# Shelvi's Portfolio XP

## Project Overview
A Windows XP Luna-themed portfolio website showcasing RevOps architecture work. Built with React 19 + Vite. Deployed to Vercel at `https://shelvi-xp-portfolio.vercel.app/`.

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

## Code Patterns
- **Window state:** Immutable reducer in `windowState.ts`
- **Pointer events:** Always `setPointerCapture()` on drag/resize start
- **Minimize:** Use `display: none`, never unmount (preserves state)
- **CSS scoping:** `.desktop-icon .pixel-icon` (shadow), not `.pixel-icon` (all icons)

## Before Committing
```bash
pnpm verify  # typecheck && test && build
```

## Deploy
- **Host:** Vercel `https://shelvi-xp-portfolio.vercel.app/`
- **Base path:** `/` (root)
- **Source:** GitHub (auto-deploy on push)

## Scope Status
- **Tier 1–2:** Deploy blockers + bugs ✅ DONE
- **Tier 3:** Visual fidelity ✅ DONE
- **Tier 4+:** Features, content, housekeeping — deferred
