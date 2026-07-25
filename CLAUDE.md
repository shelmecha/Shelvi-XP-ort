# Shelvi's Portfolio XP

## Project Overview
A Windows XP Luna-themed portfolio website showcasing RevOps architecture work. Built with React 19 + Vite. Deployed to Vercel at `https://shelvi-xp-portfolio.vercel.app/`. GitHub repo: `shelmecha/Shelvi-XP-ort`.

## Architecture
- **Framework:** React 19 + Vite (hand-written CSS, no Tailwind usage)
- **State:** Window manager in `src/windows/windowState.ts` (z-order, bounds, minimize/maximize/close)
- **Styling:** 1,227 lines of CSS (Tailwind near-dead weight, consider removing)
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

## Before Committing
```bash
pnpm verify  # typecheck && test && build
```

## Deploy
- **Host:** Vercel `https://shelvi-xp-portfolio.vercel.app/`
- **Base path:** `/` (root)
- **Source:** GitHub (auto-deploy on push)

## Scope Status
- **Tier 1:** Deploy blockers ✅ DONE (sounds, icons, OG image, git repo initialized)
- **Tier 2:** Functional bugs ✅ DONE (minimize, drag/resize, pointer cleanup, clamp-all)
- **Tier 3:** Visual fidelity ✅ DONE (title bar, borders, shadows, selection blue, buttons, taskbar, start button, icons, power overlay, login screen redesign)
- **Tier 4:** XP Features ✅ DONE (right-click context menus on desktop/icons/taskbar, XP-style tooltips, Alt+F4 + Esc shortcuts)
- **Tier 5:** Content Polish ✅ DONE (fixed hardcoded mailto, added Creative Portfolio link, Recycle Bin easter eggs, **automatic PC boot sequence**)
- **Tier 6:** Housekeeping — deferred (dead code cleanup, Tailwind removal, etc.)

## Testing & Quality
- **Unit tests:** 19 passing (Vitest)
- **Type checking:** Zero errors (TypeScript)
- **E2E tests:** Playwright (a11y via axe-core)
- **Verification:** `pnpm verify` runs typecheck + test + build

## Git & Deployment
- **Local:** `C:\Users\Shelvi\Documents\GitHub\Shelvi XP ort\`
- **GitHub:** `https://github.com/shelmecha/Shelvi-XP-ort`
- **Vercel:** Auto-deploy on push to `master` at `https://shelvi-xp-portfolio.vercel.app/`
- **Branch trap:** All work lives on `master`. A stale `main` branch also exists on GitHub with
  **unrelated history** (`f553ca5` "Initial commit", a Jul 2026 snapshot — not an ancestor of `master`).
  Vercel's Production Branch was originally `main`, so pushes to `master` silently never deployed.
  If a shipped change doesn't appear live, check the deployed bundle before re-debugging the code:
  `curl -sI <site>` (compare `Last-Modified` to the commit date) and grep the served
  `assets/index-*.js` for a string unique to the change. Do not merge `main` into `master`.
- **Current:** 123 commits, full boot sequence with auto-play

## Next Plan (Tier 6+)

### Tier 6: Housekeeping & Optimization
- Dead code cleanup (remove unused `startPortfolio` callback if no longer used in UI)
- Remove Tailwind CSS (1,227 lines — entirely hand-written now, 0% Tailwind utility usage)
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
