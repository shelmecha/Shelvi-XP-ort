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

## Code Patterns
- **Window state:** Immutable reducer in `windowState.ts`
- **Pointer events:** Always `setPointerCapture()` on drag/resize start
- **Minimize:** Use `display: none`, never unmount (preserves state)
- **CSS scoping:** `.desktop-icon .pixel-icon` (shadow), not `.pixel-icon` (all icons)
- **Tooltips:** `XPTooltip` wrapper component with `#ffffe1` XP styling
- **Context menus:** `ContextMenu` component with discriminated union `MenuItem` type (separator | action item)
- **Keyboard handlers:** Use refs + effect callback pattern to avoid stale closures in long-lived listeners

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
- **Tier 3:** Visual fidelity ✅ DONE (title bar, borders, shadows, selection blue, buttons, taskbar, start button, icons, power overlay, **login screen redesign**)
- **Tier 4:** XP Features ✅ DONE (right-click context menus on desktop/icons/taskbar, XP-style tooltips, Alt+F4 + Esc shortcuts)
- **Tier 5:** Content Polish ✅ DONE (fixed hardcoded mailto, added Creative Portfolio link, Recycle Bin easter eggs)
- **Tier 6:** Housekeeping — deferred (dead code cleanup, Tailwind removal, etc.)

## Testing & Quality
- **Unit tests:** 19 passing (Vitest)
- **Type checking:** Zero errors (TypeScript)
- **E2E tests:** Playwright (a11y via axe-core)
- **Verification:** `pnpm verify` runs typecheck + test + build

## Git & Deployment
- **Local:** `C:\Users\Shelvi\Downloads\Portolio XP\Retro Portfolio Website\`
- **GitHub:** `https://github.com/shelmecha/Shelvi-XP-ort`
- **Vercel:** Auto-deploy on push to `master`
- **Initial commit:** 121 files, login screen redesign included
