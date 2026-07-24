# Shelvi's Portfolio XP

Windows XP Luna-themed portfolio website built with React 19 + Vite.

## Development

Start the dev server:
```bash
cd "Retro Portfolio Website"
npx vite dev --host
# or: pnpm dev --host
```

Browser opens at `http://localhost:8443` (or 5173 via pnpm).

## Key Files

**App shell:**
- `src/App.tsx` - Root component, state machine (boot → login → desktop)
- `src/components/WelcomeScreen.tsx` - Startup, login, shutdown screens
- `src/components/XPWindow.tsx` - Draggable/resizable window frame
- `src/components/Taskbar.tsx` - Bottom taskbar with Start button
- `src/components/StartMenu.tsx` - Start menu

**Window manager:**
- `src/hooks/useWindowManager.ts` - Open/close/minimize/maximize/move/resize
- `src/windows/windowState.ts` - Immutable reducer for window state

**Content:**
- `src/apps/AppContent.tsx` - Routes app ID to component
- `src/apps/*.tsx` - 12 app windows (About, Projects, Skills, Games, etc.)
- `src/data/portfolio.ts` - All portfolio content (projects, skills, services)

**Styling:**
- `src/index.css` - All XP Luna styles (1,239 lines, no Tailwind used)

## Testing

```bash
npx vitest run          # Unit tests (19 passing)
npx tsc --noEmit       # Type check (0 errors)
npx vitest run --ui    # Interactive test UI
```

## Deploy

- **GitHub:** `https://github.com/shelmecha/Shelvi-XP-ort`
- **Vercel:** Auto-deploys on push to `master`
- **Base path:** `/` (root)
