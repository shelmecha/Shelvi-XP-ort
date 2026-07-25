# Shelvi's Portfolio XP

## Project Overview
A Windows XP Luna-themed portfolio website showcasing RevOps architecture work. Built with React 19 + Vite. Deployed to Vercel at `https://shelvi-xp-portfolio.vercel.app/`. GitHub repo: `shelmecha/Shelvi-XP-ort`.

## ⚠️ Working Copy
**Only edit `C:\Users\Shelvi\Documents\GitHub\Shelvi XP ort\`.** Two stale duplicates exist
and are 4+ commits behind — editing them wastes work that then has to be redone here:
- `C:\Users\Shelvi\Documents\Claude\Portolio XP\Retro Portfolio Website\` (stale)
- `C:\Users\Shelvi\Downloads\Portolio XP\Retro Portfolio Website\` (stale)

Before starting, confirm the path and `git fetch && git status -sb`. A clean working tree in a
stale clone is **not** evidence that work shipped.

## Architecture
- **Framework:** React 19 + Vite (hand-written CSS, no Tailwind usage)
- **State:** Window manager in `src/windows/windowState.ts` (z-order, bounds, minimize/maximize/close)
- **Styling:** ~1,405 lines of CSS in `src/index.css` (Tailwind still in devDeps, 0% utility usage)
- **Testing:** Vitest (unit) + Playwright (E2E with axe-core a11y)
- **Assets:** 9 system sounds (mp3), XP icons (16/32/48 PNG), wallpapers (webp)

## XP Luna Visual Standards
**SETTLED — non-negotiable for fidelity:**
- **Title bar gradient:** `#0997ff → #0053ee 50% → #0044d5 51% → #0663e5 95% → #003adc` (Luna blue)
- **Border radii:** Max 3–5px (NOT 8px+). Windows: 3px, Start menu: 5px, Start button: 8px
- **Window shadow:** NONE (only modals have shadows)
- **Selection blue:** `#316ac5` (canonical XP)
- **Client edge:** Inset `#7f9db9` top/left, `#fff` bottom/right
- **Icons:** `image-rendering: pixelated`, shadows on desktop icons only
- **Buttons:** `#003c74` border (Luna dark blue, NOT `#777` gray)
- **Taskbar top:** Bright `#3f8cf3` (NOT dark)
- **Login screen:** Deep navy gradient `#1f3f7a → #3a6cb8`, glowing 80px left stripe, flag logo, user tile, "Turn off computer" footer

## Boot Sequence
- **Flow:** Page load → BIOS POST (2.45s) → branded splash (4.2s, startup sound) → login screen → desktop
- **Skips manual "Start" button:** `initialOverlayMode()` returns "post" directly on first visit
- **Auto-triggers:** one useEffect watches overlayMode and owns both stages — `post` runs a
  silent timer to "booting", `booting` plays the startup sound and animates the marquee
- **POST screen:** `BiosPost` in `WelcomeScreen.tsx` reveals `postLines` one per 150ms
  (processor, memory test, IDE detection, DMI pool). Award-style CRT text mode + scanlines.
- **CRT feel:** `crt-power-on` keyframes flash and expand each screen so the display reads
  as waking up rather than fading in
- **Manual gate:** `startup` mode (standby readout + Start with sound / Continue silently) is
  only reached after a restart — it re-arms audio with a real click, then re-enters `post`
- **Session tracking:** `BOOT_SESSION_KEY` in sessionStorage prevents re-booting on refresh
- **Completion state:** After login, BOOT_SESSION_KEY = "complete" — skips boot on reload
- **Fallback:** If prefers-reduced-motion is set, shows login directly (accessibility)

## Code Patterns
- **Window state:** Immutable reducer in `windowState.ts`
- **Pointer events:** Always `setPointerCapture()` on drag/resize start
- **Minimize:** Use `display: none`, never unmount (preserves state)
- **CSS scoping:** `.desktop-icon .pixel-icon` (shadow), not `.pixel-icon` (all icons)
- **Tooltips:** `XPTooltip` wrapper component with `#ffffe1` XP styling
- **Context menus:** `ContextMenu` component with discriminated union `MenuItem` type (separator | action item)
- **Keyboard handlers:** Use refs + effect callback pattern to avoid stale closures in long-lived listeners
- **Transitions:** `runTransition()` callback handles sound playback + fallback timing for boot/login/logoff

## Bundled Games
Three games ship inside the site, loaded as sandboxed iframes — no Electron, no separate app:
- **Source of truth:** `public/games/{retro-chess,retro-snake,space-impact}/` (6 tracked files)
- **Registry:** `games[]` in `src/data/portfolio.ts` — each entry's `path` points at the iframe HTML
- **Host component:** `GameFrameApp.tsx` renders `<iframe sandbox="allow-scripts allow-same-origin">`
- **Library window:** `GamesApp.tsx` lists them and opens each as its own XP window
- **Licensing:** Retro Chess bundles a browser engine under GPLv3 — `LICENSE-GPL-3.0.txt` is
  served alongside it and linked from the game window footer. Keep that link intact.
- Standalone Electron builds of these games are **not** part of this repo and are not needed.

## Before Committing
```bash
pnpm verify  # typecheck && test && build
```
`pnpm` is not on PATH on this machine — use `npm run verify` (or `npm run typecheck`,
`npm run test`, `npm run build`) if `pnpm` is missing. `pnpm-lock.yaml` is the committed
lockfile; do **not** commit a `package-lock.json` alongside it.

## Deploy
- **Host:** Vercel `https://shelvi-xp-portfolio.vercel.app/`
- **Base path:** `/` (root)
- **Source:** GitHub, auto-deploy on push — **but see the branch trap below.** Pushing to
  `master` is not sufficient to ship; verify the served bundle changed.

## Scope Status
- **Tier 1:** Deploy blockers ✅ DONE (sounds, icons, OG image, git repo initialized)
- **Tier 2:** Functional bugs ✅ DONE (minimize, drag/resize, pointer cleanup, clamp-all)
- **Tier 3:** Visual fidelity ✅ DONE (title bar, borders, shadows, selection blue, buttons, taskbar, start button, icons, power overlay, login screen redesign)
- **Tier 4:** XP Features ✅ DONE (right-click context menus on desktop/icons/taskbar, XP-style tooltips, Alt+F4 + Esc shortcuts)
- **Tier 5:** Content Polish ✅ DONE (fixed hardcoded mailto, added Creative Portfolio link, Recycle Bin easter eggs, **automatic PC boot sequence with BIOS POST**)
- **Tier 6:** Housekeeping — deferred (dead code cleanup, Tailwind removal, etc.)
- **Blocked:** Nothing above is *live* until the Vercel Production Branch is switched to `master`.

## Testing & Quality
- **Unit tests:** 20 passing (Vitest)
- **Type checking:** Zero errors (TypeScript)
- **E2E tests:** Playwright (a11y via axe-core)
- **Verification:** `pnpm verify` runs typecheck + test + build
- **Boot-order checks:** timed stages can't be verified through slow tool round-trips (~4.5s
  latency vs a 2.45s POST stage). Drive a real browser instead — a scripted Playwright run that
  polls for `.post-screen` / `.boot-screen` / `.login-screen` and asserts the order, and that
  `#desktop` is never exposed mid-boot. Distinguish "React not mounted yet" (empty page, fine)
  from "desktop exposed" (a real bug) or the check reports false failures.

## Git & Deployment
- **Local:** `C:\Users\Shelvi\Documents\GitHub\Shelvi XP ort\`
- **GitHub:** `https://github.com/shelmecha/Shelvi-XP-ort`
- **Vercel:** Auto-deploy on push to `master` at `https://shelvi-xp-portfolio.vercel.app/`
- **Branch trap — ⚠️ STILL UNRESOLVED as of 2026-07-26:** All work lives on `master`. A stale
  `main` branch also exists on GitHub with **unrelated history** (`f553ca5` "Initial commit", a
  Jul 2026 snapshot — not an ancestor of `master`). Vercel's Production Branch is still `main`,
  so **pushes to `master` succeed on GitHub and deploy nothing.**
  - Confirmed 2026-07-26: live site served `assets/index-DYi-gvGq.js` (`Last-Modified` Jul 24)
    containing pre-auto-boot code, while `master` was 5 commits ahead.
  - **Fix (requires the Vercel dashboard):** Project → Settings → Git → Production Branch →
    set to `master` → Save → Redeploy.
  - Do **not** merge `main` into `master` — unrelated history.
- **Verify a deploy before debugging code.** If a shipped change isn't live, check the bundle first:
  ```bash
  curl -s https://shelvi-xp-portfolio.vercel.app/ | grep -o 'assets/index-[^"]*\.js'
  ```
  Fetch that file and grep it for a string unique to the change (e.g. `Luna Core BIOS` for the
  POST screen). Only investigate the source once the bundle is confirmed current. This has
  produced two false "nothing changed" bug reports where the code was already correct.
- **Current:** 9 commits on `master`; boot sequence = BIOS POST + auto-play splash

## Next Plan (Tier 6+)

### Tier 6: Housekeeping & Optimization
- **Switch the Vercel Production Branch to `master`** — highest priority, nothing ships until then
- Delete the two stale working copies (see Working Copy above) so only the GitHub clone remains
- Remove Tailwind from devDeps (`tailwindcss`, `@tailwindcss/vite`) — 0% utility usage.
  Note `startPortfolio` is **still live**: it backs the post-restart manual gate, don't remove it.
- Review and optimize asset loading (sounds, images preload strategy)
- Consider light/dark theme toggle (XP Luna has high contrast variant)

### Tier 7: Enhanced Experience
- **Mobile responsiveness:** Currently clamps to 640px width. Add touch-friendly window controls
- **Keyboard navigation:** Tab through windows, Alt+Tab simulation for window switching
- **More portfolio content:** Additional project details, skills matrix, timeline view
- **Sound toggle UI:** Add audible feedback toggle in settings/system tray equivalent
- **Recycle bin full state:** Animate "empty" vs "full" icon states based on interaction

### Tier 8: Optional Polish
- Window snap-to-grid when dragging
- Cascading window open animation
- Taskbar button grouping (multiple instances of same app)
- System time display in taskbar (synced to actual time, updates live)
- Registry/ini file editor window (Easter egg for deep XP fans)
