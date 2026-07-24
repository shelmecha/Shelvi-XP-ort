(() => {
  'use strict';

  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;
  const H = canvas.height;
  const HUD = 16;
  const COLORS = { ink: '#0f380f', mid: '#306230', pale: '#8bac0f', paper: '#9bbc0f' };
  const DIFFICULTIES = {
    easy: { label: 'EASY', lives: 5, spawn: 1.05, enemySpeed: .82, fire: .75, bossHp: 170, score: .8 },
    normal: { label: 'MEDIUM', lives: 4, spawn: .82, enemySpeed: 1, fire: 1, bossHp: 230, score: 1 },
    hard: { label: 'HARD', lives: 3, spawn: .62, enemySpeed: 1.23, fire: 1.3, bossHp: 310, score: 1.35 },
    nightmare: { label: 'NIGHTMARE', lives: 2, spawn: .26, enemySpeed: 1.5, fire: 1.7, bossHp: 460, score: 1.8 }
  };
  const SHIPS = {
    scout: { name: 'SCOUT', note: 'BALANCED · 1 SHOT · 10 DMG', speed: 85, cooldown: .19, shots: 1, damage: 10, lifeBonus: 0, unlock: null },
    dart: { name: 'DART', note: 'FAST · 2 SHOTS · -1 HULL', speed: 103, cooldown: .14, shots: 2, damage: 7, lifeBonus: -1, unlock: 'combo10' },
    tank: { name: 'VANGUARD', note: 'HEAVY · 18 DMG · +2 HULL', speed: 68, cooldown: .3, shots: 1, damage: 18, lifeBonus: 2, unlock: 'boss_breaker' }
  };
  const ACHIEVEMENTS = {
    first_blood: { name: 'FIRST CONTACT', note: 'Destroy your first enemy' },
    combo10: { name: 'CHAIN REACTION', note: 'Reach a 10× combo' },
    boss_breaker: { name: 'BOSS BREAKER', note: 'Defeat a boss' },
    untouched: { name: 'NO SCRATCH', note: 'Defeat a boss without damage' },
    daily: { name: 'ON THE CLOCK', note: 'Finish a daily challenge' },
    score5000: { name: 'ACE PILOT', note: 'Score 5,000 points' }
  };

  const defaultControls = {
    up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
    fire: 'Space', burst: 'KeyX', pause: 'Escape'
  };
  const defaults = {
    difficulty: 'normal', gameMode: 'normal', ship: 'scout', sound: true, alwaysOnTop: true,
    opacity: 100, best: 0, achievements: {}, controls: defaultControls
  };
  let save = loadSave();
  let audioContext = null;
  let mode = 'menu';
  let game = null;
  let lastTime = performance.now();
  let toastTimer = 0;
  let remappingAction = null;
  let musicInterval = null;
  let musicStep = 0;
  const keys = new Set();

  const panels = [...document.querySelectorAll('.panel')];
  const menu = document.getElementById('menu');
  const launchPanel = document.getElementById('launch-panel');
  const settingsPanel = document.getElementById('settings-panel');
  const controlsPanel = document.getElementById('controls-panel');
  const shipsPanel = document.getElementById('ships-panel');
  const achievementsPanel = document.getElementById('achievements-panel');
  const pausePanel = document.getElementById('pause-panel');
  const resultPanel = document.getElementById('result-panel');
  const toast = document.getElementById('toast');

  function loadSave() {
    try {
      const stored = JSON.parse(localStorage.getItem('retro-space-impact') || '{}');
      return { ...defaults, ...stored, controls: { ...defaultControls, ...(stored.controls || {}) } };
    }
    catch { return { ...defaults }; }
  }

  function persist() {
    localStorage.setItem('retro-space-impact', JSON.stringify(save));
  }

  function hidePanels() { panels.forEach(panel => panel.classList.add('hidden')); }
  function showPanel(panel) { hidePanels(); panel.classList.remove('hidden'); }

  function beep(type) {
    if (!save.sound) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const sounds = {
        shot: ['square', 180, 110, .035, .025],
        hit: ['square', 85, 55, .055, .035],
        boom: ['sawtooth', 90, 28, .14, .06],
        power: ['square', 260, 620, .12, .045],
        hurt: ['sawtooth', 150, 48, .18, .055],
        boss: ['square', 65, 140, .3, .07],
        menu: ['square', 310, 390, .06, .03]
      };
      const [wave, from, to, length, volume] = sounds[type] || sounds.menu;
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(.0001, now + length);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + length);
    } catch { /* Audio is polish; gameplay must survive blocked audio contexts. */ }
  }

  function seededRandom(seedText) {
    let seed = 2166136261;
    for (const character of seedText) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
    return () => {
      seed += 0x6D2B79F5;
      let n = seed;
      n = Math.imul(n ^ n >>> 15, n | 1);
      n ^= n + Math.imul(n ^ n >>> 7, n | 61);
      return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
  }

  function dailyKey() { return new Date().toISOString().slice(0, 10); }
  function random() { return game?.rng ? game.rng() : Math.random(); }

  function makeGame(runMode = save.gameMode) {
    const isDaily = runMode === 'daily';
    const isEndless = runMode === 'endless';
    const difficultyName = save.difficulty;
    const difficulty = DIFFICULTIES[difficultyName];
    const ship = SHIPS[save.ship] || SHIPS.scout;
    const bonusLife = ship.lifeBonus;
    return {
      runMode,
      daily: isDaily,
      endless: isEndless,
      difficultyName,
      difficulty,
      rng: isDaily ? seededRandom(dailyKey()) : null,
      time: 0,
      spawnTimer: .4,
      bossAt: isDaily ? 38 : isEndless ? 50 : 44,
      bossCycleStart: 0,
      bossRound: 0,
      score: 0,
      kills: 0,
      lives: difficulty.lives + bonusLife,
      startingLives: difficulty.lives + bonusLife,
      damageTaken: 0,
      combo: 0,
      comboTimer: 0,
      bestCombo: 0,
      special: 2,
      flash: 0,
      shake: 0,
      powerText: '',
      powerTextTimer: 0,
      player: {
        x: 19, y: H / 2, w: save.ship === 'tank' ? 21 : 19, h: save.ship === 'tank' ? 12 : 11,
        speed: ship.speed, cooldown: ship.cooldown, shots: ship.shots, damage: ship.damage,
        shotTimer: 0, invincible: 1.8
      },
      bullets: [],
      enemies: [],
      enemyBullets: [],
      particles: [],
      powerups: [],
      stars: Array.from({ length: 24 }, () => ({ x: random() * W, y: HUD + random() * (H - HUD), s: random() < .2 ? 2 : 1, v: 6 + random() * 14 })),
      rapid: 0,
      triple: 0,
      boss: null,
      bossWarning: 0,
      ended: false
    };
  }

  function startGame(runMode = save.gameMode) {
    game = makeGame(runMode);
    mode = 'playing';
    hidePanels();
    unlockAudio();
    startMusic();
    beep('menu');
  }

  function unlockAudio() {
    if (!save.sound) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume();
    } catch { /* ignored */ }
  }

  function playMusicStep() {
    if (!save.sound || !audioContext) return;
    const menuNotes = [220, 0, 277, 0, 330, 0, 277, 247, 0, 294, 0, 370, 0, 330, 277, 0];
    const gameNotes = [220, 277, 330, 440, 330, 277, 247, 330, 294, 370, 440, 370, 330, 294, 247, 185];
    const sequence = mode === 'playing' ? gameNotes : menuNotes;
    const frequency = sequence[musicStep % sequence.length];
    const now = audioContext.currentTime;
    if (frequency) {
      musicTone(frequency, now, .11, .009, 'square');
      if (mode === 'playing' && musicStep % 4 === 0) musicTone(frequency / 2, now, .14, .004, 'triangle');
    }
    musicStep++;
  }

  function musicTone(frequency, start, duration, volume, type) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function startMusic() {
    if (!save.sound || musicInterval) return;
    unlockAudio();
    musicStep = 0;
    playMusicStep();
    musicInterval = setInterval(playMusicStep, 155);
  }

  function stopMusic() {
    if (musicInterval) clearInterval(musicInterval);
    musicInterval = null;
  }

  function firePlayer(force = false) {
    if (!game || mode !== 'playing') return;
    const player = game.player;
    const cooldown = game.rapid > 0 ? player.cooldown * .42 : player.cooldown;
    if (!force && player.shotTimer > 0) return;
    const angles = game.triple > 0 ? [-.18, 0, .18] : [0];
    const barrels = player.shots === 2 ? [-3, 3] : [0];
    barrels.forEach(offset => angles.forEach(angle => game.bullets.push({
      x: player.x + player.w,
      y: player.y + player.h / 2 - 1 + offset,
      vx: 128,
      vy: 128 * angle,
      w: save.ship === 'tank' ? 8 : 6,
      h: save.ship === 'tank' ? 3 : 2,
      damage: player.damage
    })));
    player.shotTimer = cooldown;
    beep('shot');
  }

  function useBurst() {
    if (!game || mode !== 'playing' || game.special <= 0) return;
    game.special--;
    game.flash = .12;
    game.shake = .22;
    game.enemyBullets.length = 0;
    game.enemies.forEach(enemy => damageEnemy(enemy, 35));
    if (game.boss) damageBoss(24);
    burst(game.player.x + 12, game.player.y + 5, 22);
    beep('boom');
  }

  function spawnEnemy() {
    const roll = random();
    const kind = roll < .16 ? 'sine' : roll < .36 ? 'shooter' : roll < .48 ? 'tank' : 'drone';
    const data = {
      drone: { w: 14, h: 9, hp: 10, speed: 48, points: 70 },
      sine: { w: 15, h: 11, hp: 14, speed: 43, points: 100 },
      shooter: { w: 17, h: 12, hp: 20, speed: 36, points: 140 },
      tank: { w: 20, h: 14, hp: 38, speed: 25, points: 220 }
    }[kind];
    const y = HUD + 13 + random() * (H - HUD - 48);
    game.enemies.push({
      ...data, kind, maxHp: data.hp, x: W + data.w, y, baseY: y,
      speed: data.speed * game.difficulty.enemySpeed, phase: random() * 6.28,
      fireTimer: .7 + random() * 1.7, dead: false
    });
  }

  function spawnBoss() {
    const scaledHp = Math.round(game.difficulty.bossHp * (1 + game.bossRound * .35));
    game.boss = {
      x: W + 25, y: HUD + 22, w: 40, h: 53, hp: scaledHp,
      maxHp: scaledHp, targetX: W - 52, vy: 14,
      fireTimer: 1, burstTimer: 3.4, dead: false
    };
    game.bossWarning = 2.2;
    game.enemies.length = 0;
    beep('boss');
  }

  function enemyFire(enemy, aimed = false) {
    const centerX = enemy.x;
    const centerY = enemy.y + enemy.h / 2;
    let vx = -31 * game.difficulty.fire;
    let vy = 0;
    if (aimed) {
      const dx = game.player.x - centerX;
      const dy = game.player.y - centerY;
      const length = Math.hypot(dx, dy) || 1;
      vx = dx / length * 36 * game.difficulty.fire;
      vy = dy / length * 36 * game.difficulty.fire;
    }
    game.enemyBullets.push({ x: centerX, y: centerY, vx, vy, w: 4, h: 3 });
  }

  function update(dt) {
    if (!game || mode !== 'playing') return;
    dt = Math.min(dt, .034);
    const player = game.player;
    game.time += dt;
    player.shotTimer = Math.max(0, player.shotTimer - dt);
    player.invincible = Math.max(0, player.invincible - dt);
    game.comboTimer = Math.max(0, game.comboTimer - dt);
    if (game.comboTimer === 0) game.combo = 0;
    game.rapid = Math.max(0, game.rapid - dt);
    game.triple = Math.max(0, game.triple - dt);
    game.flash = Math.max(0, game.flash - dt);
    game.shake = Math.max(0, game.shake - dt);
    game.bossWarning = Math.max(0, game.bossWarning - dt);
    game.powerTextTimer = Math.max(0, game.powerTextTimer - dt);

    const dx = (keys.has(save.controls.right) ? 1 : 0) - (keys.has(save.controls.left) ? 1 : 0);
    const dy = (keys.has(save.controls.down) ? 1 : 0) - (keys.has(save.controls.up) ? 1 : 0);
    const diagonal = dx && dy ? .707 : 1;
    player.x = clamp(player.x + dx * player.speed * diagonal * dt, 5, W - player.w - 5);
    player.y = clamp(player.y + dy * player.speed * diagonal * dt, HUD + 5, H - player.h - 18);
    if (keys.has(save.controls.fire)) firePlayer();

    game.stars.forEach(star => {
      star.x -= star.v * dt;
      if (star.x < 0) { star.x = W; star.y = HUD + random() * (H - HUD); }
    });

    if (!game.boss && game.time >= game.bossAt) spawnBoss();
    if (!game.boss) {
      game.spawnTimer -= dt;
      if (game.spawnTimer <= 0) {
        spawnEnemy();
        const pressure = Math.max(.62, 1 - game.time / 110);
        game.spawnTimer = game.difficulty.spawn * pressure * (.75 + random() * .55);
      }
    }

    game.bullets.forEach(bullet => { bullet.x += bullet.vx * dt; bullet.y += bullet.vy * dt; });
    game.bullets = game.bullets.filter(bullet => bullet.x < W + 8 && bullet.y > HUD && bullet.y < H);

    game.enemies.forEach(enemy => {
      enemy.x -= enemy.speed * dt;
      enemy.phase += dt * 3;
      if (enemy.kind === 'sine') enemy.y = enemy.baseY + Math.sin(enemy.phase) * 20;
      if (enemy.kind === 'shooter' || enemy.kind === 'tank') {
        enemy.fireTimer -= dt;
        if (enemy.fireTimer <= 0 && enemy.x < W - 15) {
          enemyFire(enemy, enemy.kind === 'tank');
          enemy.fireTimer = (enemy.kind === 'tank' ? 1.25 : 1.8) / game.difficulty.fire + random() * .6;
        }
      }
      if (enemy.x + enemy.w < 0) { enemy.dead = true; hurtPlayer(); }
      if (overlap(player, enemy)) { enemy.dead = true; hurtPlayer(); }
      game.bullets.forEach(bullet => {
        if (!enemy.dead && overlap(bullet, enemy)) {
          bullet.x = W + 99;
          damageEnemy(enemy, bullet.damage);
        }
      });
    });
    game.enemies = game.enemies.filter(enemy => !enemy.dead);

    updateBoss(dt);
    game.enemyBullets.forEach(bullet => {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      if (overlap(player, bullet)) { bullet.x = -99; hurtPlayer(); }
    });
    game.enemyBullets = game.enemyBullets.filter(bullet => bullet.x > -8 && bullet.x < W + 8 && bullet.y > HUD - 5 && bullet.y < H + 5);

    game.powerups.forEach(power => {
      power.x -= 45 * dt;
      power.phase += dt * 5;
      power.y = power.baseY + Math.sin(power.phase) * 5;
      if (overlap(player, power)) { power.dead = true; collectPower(power.kind); }
    });
    game.powerups = game.powerups.filter(power => !power.dead && power.x > -10);
    game.particles.forEach(particle => {
      particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt;
    });
    game.particles = game.particles.filter(particle => particle.life > 0);
  }

  function updateBoss(dt) {
    const boss = game.boss;
    if (!boss || boss.dead) return;
    if (boss.x > boss.targetX) boss.x -= 16 * dt;
    else {
      boss.y += boss.vy * dt;
      if (boss.y < HUD + 15 || boss.y + boss.h > H - 18) boss.vy *= -1;
      boss.fireTimer -= dt;
      boss.burstTimer -= dt;
      if (boss.fireTimer <= 0) {
        enemyFire(boss, true);
        boss.fireTimer = .75 / game.difficulty.fire;
      }
      if (boss.burstTimer <= 0) {
        [-.65, -.32, 0, .32, .65].forEach(slope => game.enemyBullets.push({
          x: boss.x, y: boss.y + boss.h / 2, vx: -35, vy: 35 * slope, w: 4, h: 3
        }));
        boss.burstTimer = 3.1;
      }
    }
    game.bullets.forEach(bullet => {
      if (overlap(bullet, boss)) { bullet.x = W + 99; damageBoss(bullet.damage); }
    });
    if (overlap(game.player, boss)) hurtPlayer();
  }

  function damageEnemy(enemy, amount) {
    enemy.hp -= amount;
    beep('hit');
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      addKill(enemy.points);
      burst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, enemy.kind === 'tank' ? 12 : 7);
      if (random() < .115) spawnPower(enemy.x, enemy.y);
      beep('boom');
    }
  }

  function damageBoss(amount) {
    const boss = game.boss;
    if (!boss || boss.dead) return;
    boss.hp -= amount;
    game.score += Math.ceil(amount * game.difficulty.score);
    if (boss.hp <= 0) {
      boss.dead = true;
      game.score += Math.round(1800 * game.difficulty.score);
      burst(boss.x + boss.w / 2, boss.y + boss.h / 2, 38);
      beep('boom');
      earn('boss_breaker');
      if (game.damageTaken === 0) earn('untouched');
      if (game.daily) earn('daily');
      const completedGame = game;
      if (game.endless) {
        game.bossRound++;
        setTimeout(() => {
          if (game !== completedGame || completedGame.ended) return;
          game.boss = null;
          game.bossCycleStart = game.time;
          game.bossAt = game.time + Math.max(30, 46 - game.bossRound * 2);
          game.spawnTimer = .8;
          showToast(`WAVE ${game.bossRound + 1}`);
        }, 650);
      } else {
        setTimeout(() => { if (game === completedGame) finish(true); }, 650);
      }
    }
  }

  function addKill(basePoints) {
    game.kills++;
    game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
    game.comboTimer = 2.6;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const multiplier = Math.min(8, 1 + Math.floor((game.combo - 1) / 3));
    game.score += Math.round(basePoints * multiplier * game.difficulty.score);
    earn('first_blood');
    if (game.combo >= 10) earn('combo10');
    if (game.score >= 5000) earn('score5000');
  }

  function spawnPower(x, y) {
    const kind = random() < .48 ? 'rapid' : random() < .86 ? 'triple' : 'burst';
    game.powerups.push({ x, y, baseY: y, phase: 0, w: 9, h: 9, kind, dead: false });
  }

  function collectPower(kind) {
    if (kind === 'rapid') game.rapid = Math.max(game.rapid, 9);
    if (kind === 'triple') game.triple = Math.max(game.triple, 9);
    if (kind === 'burst') game.special = Math.min(3, game.special + 1);
    game.powerText = kind === 'rapid' ? 'RAPID FIRE' : kind === 'triple' ? 'TRIPLE SHOT' : 'BURST +1';
    game.powerTextTimer = 1.3;
    beep('power');
  }

  function hurtPlayer() {
    if (!game || game.player.invincible > 0 || game.ended) return;
    game.lives--;
    game.damageTaken++;
    game.combo = 0;
    game.comboTimer = 0;
    game.player.invincible = 1.7;
    game.player.x = 19;
    game.shake = .35;
    burst(game.player.x + 9, game.player.y + 5, 16);
    beep('hurt');
    if (game.lives <= 0) finish(false);
  }

  function finish(won) {
    if (!game || game.ended) return;
    game.ended = true;
    mode = 'result';
    save.best = Math.max(save.best || 0, game.score);
    if (game.score >= 5000) earn('score5000');
    persist();
    document.getElementById('result-title').textContent = won ? 'MISSION CLEAR' : 'GAME OVER';
    document.getElementById('result-score').textContent = `SCORE ${String(game.score).padStart(6, '0')}`;
    document.getElementById('result-best').textContent = `BEST  ${String(save.best).padStart(6, '0')}`;
    showPanel(resultPanel);
  }

  function earn(id) {
    if (save.achievements[id]) return;
    save.achievements[id] = true;
    persist();
    showToast(`MEDAL · ${ACHIEVEMENTS[id].name}`);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 1900);
  }

  function burst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const speed = 15 + random() * 65;
      game.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .25 + random() * .55, s: random() < .3 ? 3 : 2 });
    }
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  function draw() {
    ctx.save();
    if (game?.shake > 0) ctx.translate(Math.round((random() - .5) * 4), Math.round((random() - .5) * 4));
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, W, H);
    if (game && mode !== 'menu') drawGame();
    else drawMenuBackdrop();
    if (game?.flash > 0) {
      ctx.fillStyle = COLORS.ink;
      ctx.globalAlpha = .38;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawMenuBackdrop() {
    ctx.fillStyle = COLORS.pale;
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
  }

  function drawGame() {
    ctx.fillStyle = COLORS.pale;
    ctx.fillRect(0, HUD, W, H - HUD);
    ctx.fillStyle = COLORS.mid;
    game.stars.forEach(star => ctx.fillRect(Math.round(star.x), Math.round(star.y), star.s, star.s));
    ctx.fillStyle = COLORS.ink;
    game.stars.filter((_, index) => index % 5 === 0).forEach(star => ctx.fillRect(Math.round(star.x), Math.round(star.y), 1, 1));

    drawHud();
    drawHorizon();
    drawShip(game.player.x, game.player.y, save.ship, game.player.invincible > 0 && Math.floor(game.player.invincible * 10) % 2 === 0);
    game.bullets.forEach(bullet => {
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(Math.round(bullet.x), Math.round(bullet.y), bullet.w, bullet.h);
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(Math.round(bullet.x + 2), Math.round(bullet.y), 2, 1);
    });
    game.enemies.forEach(drawEnemy);
    if (game.boss && !game.boss.dead) drawBoss(game.boss);
    game.enemyBullets.forEach(bullet => {
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(Math.round(bullet.x), Math.round(bullet.y), bullet.w, bullet.h);
    });
    game.powerups.forEach(drawPower);
    ctx.fillStyle = COLORS.ink;
    game.particles.forEach(particle => ctx.fillRect(Math.round(particle.x), Math.round(particle.y), particle.s, particle.s));

    if (game.bossWarning > 0 && Math.floor(game.bossWarning * 6) % 2) {
      pixelText('! WARNING !', W / 2, 61, 10, 'center');
    }
    if (game.powerTextTimer > 0) pixelText(game.powerText, W / 2, H - 13, 9, 'center');
  }

  function drawHud() {
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, W, HUD);
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(0, HUD - 2, W, 2);
    pixelText(`♥${game.lives}`, 4, 11, 10);
    pixelText(String(game.score).padStart(6, '0'), 27, 11, 9);

    if (game.boss && !game.boss.dead) {
      const width = 42;
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(W - width - 5, 5, width, 6);
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(W - width - 4, 6, Math.max(0, (width - 2) * game.boss.hp / game.boss.maxHp), 4);
    } else {
      const progress = Math.min(1, (game.time - game.bossCycleStart) / (game.bossAt - game.bossCycleStart));
      const barWidth = 42;
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(W - barWidth - 5, 5, barWidth, 6);
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(W - barWidth - 4, 6, Math.round((barWidth - 2) * progress), 4);
    }
  }

  function drawHorizon() {
    const groundY = H - 10;
    const offset = Math.floor(game.time * 6) % 64;
    ctx.fillStyle = COLORS.mid;
    ctx.fillRect(0, groundY + 5, W, 5);
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(0, groundY + 3, W, 2);
    for (let x = -offset - 20, index = 0; x < W + 30; x += 32, index++) {
      const height = 3 + ((index * 7 + 5) % 8);
      ctx.fillRect(x, groundY + 3 - height, 19, height);
      ctx.fillRect(x + 4, groundY - height - 1, 3, 4);
      if (index % 3 === 0) ctx.fillRect(x + 13, groundY - height - 3, 2, 6);
      ctx.fillStyle = COLORS.paper;
      ctx.fillRect(x + 4, groundY - Math.max(1, height - 3), 3, 2);
      ctx.fillStyle = COLORS.ink;
    }
  }

  function drawShip(x, y, kind, hidden) {
    if (hidden) return;
    x = Math.round(x); y = Math.round(y);
    ctx.fillStyle = COLORS.ink;
    if (kind === 'dart') {
      ctx.fillRect(x, y + 4, 19, 4); ctx.fillRect(x + 5, y + 2, 9, 8); ctx.fillRect(x + 9, y, 4, 11);
    } else if (kind === 'tank') {
      ctx.fillRect(x, y + 2, 18, 8); ctx.fillRect(x + 4, y, 9, 12); ctx.fillRect(x + 18, y + 4, 3, 4);
    } else {
      ctx.fillRect(x, y + 4, 19, 4); ctx.fillRect(x + 4, y + 1, 10, 10); ctx.fillRect(x + 13, y + 3, 7, 6);
    }
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(x + 8, y + 4, 4, 2);
    ctx.fillStyle = COLORS.mid;
    ctx.fillRect(x - 3, y + 4, 4, 2);
  }

  function drawEnemy(enemy) {
    const x = Math.round(enemy.x), y = Math.round(enemy.y);
    ctx.fillStyle = COLORS.ink;
    if (enemy.kind === 'sine') {
      ctx.fillRect(x + 2, y, 10, 11); ctx.fillRect(x, y + 3, 15, 5);
    } else if (enemy.kind === 'shooter') {
      ctx.fillRect(x, y + 2, 15, 8); ctx.fillRect(x - 3, y + 5, 4, 3); ctx.fillRect(x + 6, y, 7, 12);
    } else if (enemy.kind === 'tank') {
      ctx.fillRect(x, y + 2, 20, 10); ctx.fillRect(x + 4, y, 12, 14); ctx.fillRect(x - 3, y + 6, 4, 3);
    } else {
      ctx.fillRect(x, y + 2, 14, 7); ctx.fillRect(x + 3, y, 8, 11);
    }
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(x + 4, y + 4, 3, 2);
  }

  function drawBoss(boss) {
    const x = Math.round(boss.x), y = Math.round(boss.y);
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(x + 7, y, 25, 53);
    ctx.fillRect(x, y + 8, 40, 15);
    ctx.fillRect(x + 3, y + 31, 34, 15);
    ctx.fillRect(x - 6, y + 15, 10, 7);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(x + 9, y + 9, 8, 6);
    ctx.fillRect(x + 10, y + 34, 14, 7);
    ctx.fillStyle = COLORS.mid;
    ctx.fillRect(x + 13, y + 17, 17, 3);
    ctx.fillRect(x + 14, y + 46, 13, 4);
  }

  function drawPower(power) {
    const x = Math.round(power.x), y = Math.round(power.y);
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(x + 2, y, 5, 9); ctx.fillRect(x, y + 2, 9, 5);
    ctx.fillStyle = COLORS.paper;
    pixelText(power.kind === 'rapid' ? 'R' : power.kind === 'triple' ? 'T' : 'X', x + 4.5, y + 7, 6, 'center');
  }

  function pixelText(text, x, y, size = 8, align = 'left') {
    ctx.fillStyle = COLORS.ink;
    ctx.font = `bold ${size}px "Courier New", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y);
  }

  function loop(now) {
    update((now - lastTime) / 1000);
    draw();
    lastTime = now;
    requestAnimationFrame(loop);
  }

  function renderShips() {
    const list = document.getElementById('ship-list');
    list.innerHTML = '';
    Object.entries(SHIPS).forEach(([id, ship]) => {
      const unlocked = !ship.unlock || save.achievements[ship.unlock];
      const card = document.createElement('div');
      card.className = `ship-card ${save.ship === id ? 'selected' : ''}`;
      const preview = document.createElement('canvas');
      preview.className = 'ship-preview';
      preview.width = 48;
      preview.height = 28;
      const button = document.createElement('button');
      button.textContent = unlocked ? (save.ship === id ? 'ACTIVE' : 'SELECT') : 'LOCKED';
      button.disabled = !unlocked;
      button.addEventListener('click', () => {
        save.ship = id; persist(); renderShips(); beep('menu');
      });
      const info = document.createElement('div');
      const lockText = ship.unlock ? ` · ${ACHIEVEMENTS[ship.unlock].name}` : '';
      info.innerHTML = `<strong>${ship.name}</strong><small>${unlocked ? ship.note : `LOCKED${lockText}`}</small>`;
      card.append(preview, info, button);
      list.append(card);
      drawShipPreview(preview, id, save.ship === id);
    });
  }

  function drawShipPreview(canvasElement, shipId, selected) {
    const preview = canvasElement.getContext('2d');
    preview.imageSmoothingEnabled = false;
    preview.clearRect(0, 0, 48, 28);
    preview.fillStyle = selected ? COLORS.paper : COLORS.ink;
    const x = 8, y = 8;
    if (shipId === 'dart') {
      preview.fillRect(x, y + 5, 29, 5);
      preview.fillRect(x + 8, y + 2, 15, 11);
      preview.fillRect(x + 15, y, 5, 16);
      preview.fillRect(x + 27, y + 2, 8, 3);
      preview.fillRect(x + 27, y + 11, 8, 3);
    } else if (shipId === 'tank') {
      preview.fillRect(x, y + 3, 29, 12);
      preview.fillRect(x + 7, y, 15, 18);
      preview.fillRect(x + 29, y + 6, 7, 5);
    } else {
      preview.fillRect(x, y + 5, 29, 6);
      preview.fillRect(x + 6, y + 1, 17, 14);
      preview.fillRect(x + 21, y + 3, 13, 10);
    }
    preview.fillStyle = selected ? COLORS.ink : COLORS.paper;
    preview.fillRect(x + 13, y + 6, 6, 3);
  }

  function renderAchievements() {
    const list = document.getElementById('achievement-list');
    list.innerHTML = '';
    Object.entries(ACHIEVEMENTS).forEach(([id, medal]) => {
      const earned = Boolean(save.achievements[id]);
      const card = document.createElement('div');
      card.className = `medal-card ${earned ? 'earned' : ''}`;
      card.innerHTML = `<span class="medal-icon">${earned ? '◆' : '◇'}</span><div><strong>${medal.name}</strong><small>${medal.note}</small></div>`;
      list.append(card);
    });
  }

  function prettyKey(code) {
    const names = {
      ArrowUp: 'UP ARROW', ArrowDown: 'DOWN ARROW', ArrowLeft: 'LEFT ARROW', ArrowRight: 'RIGHT ARROW',
      Space: 'SPACE', Escape: 'ESC', Enter: 'ENTER', Backspace: 'BACKSPACE', ShiftLeft: 'L SHIFT',
      ShiftRight: 'R SHIFT', ControlLeft: 'L CTRL', ControlRight: 'R CTRL'
    };
    return names[code] || code.replace(/^Key/, '').replace(/^Digit/, '');
  }

  function renderControls() {
    const labels = { up: 'MOVE UP', down: 'MOVE DOWN', left: 'MOVE LEFT', right: 'MOVE RIGHT', fire: 'FIRE', burst: 'EMP BURST', pause: 'PAUSE' };
    const list = document.getElementById('control-list');
    list.innerHTML = '';
    Object.entries(labels).forEach(([action, label]) => {
      const row = document.createElement('div');
      row.className = 'control-bind';
      const name = document.createElement('span');
      name.textContent = label;
      const button = document.createElement('button');
      button.textContent = remappingAction === action ? 'PRESS KEY…' : prettyKey(save.controls[action]);
      button.classList.toggle('listening', remappingAction === action);
      button.addEventListener('click', () => { remappingAction = action; renderControls(); });
      row.append(name, button);
      list.append(row);
    });
  }

  function assignControl(action, code) {
    const oldCode = save.controls[action];
    const conflict = Object.keys(save.controls).find(key => key !== action && save.controls[key] === code);
    if (conflict) save.controls[conflict] = oldCode;
    save.controls[action] = code;
    remappingAction = null;
    persist();
    renderControls();
    updateControlSummary();
    beep('menu');
  }

  function updateControlSummary() {
    const summary = document.querySelector('.controls');
    if (summary) summary.textContent = `${prettyKey(save.controls.fire)} FIRE · ${prettyKey(save.controls.burst)} BURST · SETTINGS TO REMAP`;
  }

  document.querySelectorAll('[data-difficulty]').forEach(button => {
    button.classList.toggle('selected', button.dataset.difficulty === save.difficulty);
    button.addEventListener('click', () => {
      save.difficulty = button.dataset.difficulty;
      document.querySelectorAll('[data-difficulty]').forEach(item => item.classList.toggle('selected', item === button));
      persist(); beep('menu');
    });
  });

  document.querySelectorAll('[data-game-mode]').forEach(button => {
    button.classList.toggle('selected', button.dataset.gameMode === save.gameMode);
    button.addEventListener('click', () => {
      save.gameMode = button.dataset.gameMode;
      document.querySelectorAll('[data-game-mode]').forEach(item => item.classList.toggle('selected', item === button));
      persist(); beep('menu');
    });
  });

  document.getElementById('enter-game').addEventListener('click', () => {
    startMusic();
    showPanel(launchPanel);
    beep('menu');
  });
  document.getElementById('start').addEventListener('click', () => startGame(save.gameMode));
  document.getElementById('menu-back').addEventListener('click', () => { showPanel(menu); beep('menu'); });
  document.getElementById('settings').addEventListener('click', () => showPanel(settingsPanel));
  document.getElementById('controls-settings').addEventListener('click', () => {
    remappingAction = null;
    renderControls();
    showPanel(controlsPanel);
  });
  document.getElementById('controls-back').addEventListener('click', () => {
    remappingAction = null;
    showPanel(settingsPanel);
  });
  document.getElementById('ships').addEventListener('click', () => { renderShips(); showPanel(shipsPanel); });
  document.getElementById('achievements').addEventListener('click', () => { renderAchievements(); showPanel(achievementsPanel); });
  document.querySelectorAll('.back').forEach(button => button.addEventListener('click', () => showPanel(menu)));
  document.getElementById('resume').addEventListener('click', () => { mode = 'playing'; hidePanels(); });
  document.getElementById('restart').addEventListener('click', () => startGame(game?.runMode || save.gameMode));
  document.getElementById('quit').addEventListener('click', () => { mode = 'menu'; game = null; showPanel(menu); });
  document.getElementById('again').addEventListener('click', () => startGame(game?.runMode || save.gameMode));
  document.getElementById('result-menu').addEventListener('click', () => { mode = 'menu'; game = null; showPanel(menu); });

  const soundToggle = document.getElementById('sound-toggle');
  const topToggle = document.getElementById('top-toggle');
  const opacitySlider = document.getElementById('opacity-slider');
  const opacityValue = document.getElementById('opacity-value');
  soundToggle.checked = save.sound;
  topToggle.checked = save.alwaysOnTop;
  opacitySlider.value = save.opacity;
  opacityValue.value = `${save.opacity}%`;
  soundToggle.addEventListener('change', () => {
    save.sound = soundToggle.checked;
    persist();
    if (save.sound) { startMusic(); beep('menu'); }
    else stopMusic();
  });
  topToggle.addEventListener('change', async () => {
    save.alwaysOnTop = topToggle.checked; persist();
    if (window.desktopWindow) await window.desktopWindow.setAlwaysOnTop(save.alwaysOnTop);
  });
  opacitySlider.addEventListener('input', async () => {
    save.opacity = Number(opacitySlider.value);
    opacityValue.value = `${save.opacity}%`;
    persist();
    if (window.desktopWindow) await window.desktopWindow.setOpacity(save.opacity / 100);
    else document.getElementById('game').style.opacity = save.opacity / 100;
  });

  window.addEventListener('keydown', event => {
    if (remappingAction) {
      event.preventDefault();
      assignControl(remappingAction, event.code);
      return;
    }
    if (Object.values(save.controls).includes(event.code)) event.preventDefault();
    if (event.code === save.controls.pause && (mode === 'playing' || mode === 'paused')) {
      mode = mode === 'playing' ? 'paused' : 'playing';
      mode === 'paused' ? showPanel(pausePanel) : hidePanels();
      return;
    }
    if (event.code === save.controls.fire && !event.repeat) firePlayer(true);
    if (event.code === save.controls.burst && !event.repeat) useBurst();
    keys.add(event.code);
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  window.addEventListener('blur', () => {
    keys.clear();
    if (mode === 'playing') { mode = 'paused'; showPanel(pausePanel); }
  });

  if (!window.desktopWindow) document.getElementById('game').style.opacity = save.opacity / 100;
  updateControlSummary();
  requestAnimationFrame(loop);
})();
