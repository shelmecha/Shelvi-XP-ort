import { appDefinitions } from "../data/portfolio"
import type { PortfolioAppId, WindowBounds, WindowState } from "../types"

// Windows XP's Luna taskbar is a compact 30px at standard desktop scale.
export const TASKBAR_HEIGHT = 30

export interface ViewportSize {
  width: number
  height: number
}

export interface WindowManagerState {
  windows: Record<PortfolioAppId, WindowState>
  topZIndex: number
}

export type WindowAction =
  | { type: "open", id: PortfolioAppId }
  | { type: "close", id: PortfolioAppId }
  | { type: "minimize", id: PortfolioAppId }
  | { type: "focus", id: PortfolioAppId }
  | { type: "toggle-maximize", id: PortfolioAppId }
  | {
      type: "move",
      id: PortfolioAppId,
      x: number,
      y: number,
      viewport: ViewportSize,
    }
  | {
      type: "resize",
      id: PortfolioAppId,
      bounds: WindowBounds,
      viewport: ViewportSize,
    }
  | { type: "clamp-all", viewport: ViewportSize }

export function createInitialWindowManagerState(): WindowManagerState {
  const entries = Object.values(appDefinitions).map((definition, index) => [
    definition.id,
    {
      id: definition.id,
      ...definition.initialBounds,
      open: definition.id === "about",
      minimized: false,
      maximized: false,
      zIndex: 100 + index,
    } satisfies WindowState,
  ])

  return {
    windows: Object.fromEntries(entries) as Record<PortfolioAppId, WindowState>,
    topZIndex: 120,
  }
}

export function clampBounds(
  id: PortfolioAppId,
  bounds: WindowBounds,
  viewport: ViewportSize,
): WindowBounds {
  const minimums = appDefinitions[id].minimums
  const availableHeight = Math.max(220, viewport.height - TASKBAR_HEIGHT)
  const width = Math.min(
    Math.max(minimums.width, bounds.width),
    Math.max(280, viewport.width),
  )
  const height = Math.min(
    Math.max(minimums.height, bounds.height),
    availableHeight,
  )
  const maxX = Math.max(0, viewport.width - Math.min(140, width))
  const maxY = Math.max(0, availableHeight - 32)

  return {
    x: Math.min(Math.max(0, bounds.x), maxX),
    y: Math.min(Math.max(0, bounds.y), maxY),
    width,
    height,
  }
}

export function windowManagerReducer(
  state: WindowManagerState,
  action: WindowAction,
): WindowManagerState {
  const current =
    action.type === "clamp-all" ? undefined : state.windows[action.id]

  if (action.type === "clamp-all") {
    const windows = Object.fromEntries(
      Object.entries(state.windows).map(([id, windowState]) => [
        id,
        windowState.maximized
          ? windowState
          : {
              ...windowState,
              ...clampBounds(id as PortfolioAppId, windowState, action.viewport),
            },
      ]),
    ) as Record<PortfolioAppId, WindowState>
    return { ...state, windows }
  }

  if (!current) return state

  const replace = (
    next: WindowState,
    topZIndex = state.topZIndex,
  ): WindowManagerState => ({
    windows: { ...state.windows, [action.id]: next },
    topZIndex,
  })

  switch (action.type) {
    case "open": {
      const topZIndex = state.topZIndex + 1
      return replace(
        { ...current, open: true, minimized: false, zIndex: topZIndex },
        topZIndex,
      )
    }
    case "close":
      return replace({
        ...current,
        open: false,
        minimized: false,
        maximized: false,
      })
    case "minimize":
      return replace({ ...current, minimized: true })
    case "focus": {
      if (
        !current.open ||
        current.minimized ||
        current.zIndex === state.topZIndex
      )
        return state
      const topZIndex = state.topZIndex + 1
      return replace({ ...current, zIndex: topZIndex }, topZIndex)
    }
    case "toggle-maximize": {
      const topZIndex = state.topZIndex + 1
      return replace(
        {
          ...current,
          maximized: !current.maximized,
          minimized: false,
          zIndex: topZIndex,
        },
        topZIndex,
      )
    }
    case "move": {
      if (current.maximized) return state
      const bounds = clampBounds(
        action.id,
        { ...current, x: action.x, y: action.y },
        action.viewport,
      )
      return replace({ ...current, ...bounds })
    }
    case "resize": {
      if (current.maximized) return state
      const bounds = clampBounds(action.id, action.bounds, action.viewport)
      return replace({ ...current, ...bounds })
    }
  }
}
