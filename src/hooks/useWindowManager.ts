import { useCallback, useEffect, useMemo, useReducer } from "react"
import type { PortfolioAppId, WindowBounds } from "../types"
import {
  createInitialWindowManagerState,
  windowManagerReducer,
} from "../windows/windowState"

function getViewport() {
  return { width: window.innerWidth, height: window.innerHeight }
}

export function useWindowManager() {
  const [state, dispatch] = useReducer(
    windowManagerReducer,
    undefined,
    createInitialWindowManagerState,
  )

  useEffect(() => {
    const clamp = () => dispatch({ type: "clamp-all", viewport: getViewport() })
    clamp()
    window.addEventListener("resize", clamp)
    return () => window.removeEventListener("resize", clamp)
  }, [])

  const openApp = useCallback(
    (id: PortfolioAppId) => dispatch({ type: "open", id }),
    [],
  )
  const closeApp = useCallback(
    (id: PortfolioAppId) => dispatch({ type: "close", id }),
    [],
  )
  const minimizeApp = useCallback(
    (id: PortfolioAppId) => dispatch({ type: "minimize", id }),
    [],
  )
  const focusApp = useCallback(
    (id: PortfolioAppId) => dispatch({ type: "focus", id }),
    [],
  )
  const toggleMaximize = useCallback(
    (id: PortfolioAppId) => dispatch({ type: "toggle-maximize", id }),
    [],
  )
  const moveApp = useCallback(
    (id: PortfolioAppId, x: number, y: number) =>
      dispatch({ type: "move", id, x, y, viewport: getViewport() }),
    [],
  )
  const resizeApp = useCallback(
    (id: PortfolioAppId, bounds: WindowBounds) =>
      dispatch({ type: "resize", id, bounds, viewport: getViewport() }),
    [],
  )

  const activeId = useMemo(() => {
    return Object.values(state.windows)
      .filter((item) => item.open && !item.minimized)
      .sort((a, b) => b.zIndex - a.zIndex)[0]?.id
  }, [state.windows])

  const toggleTaskbarApp = useCallback(
    (id: PortfolioAppId) => {
      const target = state.windows[id]
      if (target.minimized) {
        dispatch({ type: "open", id })
      } else if (activeId === id) {
        dispatch({ type: "minimize", id })
      } else {
        dispatch({ type: "focus", id })
      }
    },
    [activeId, state.windows],
  )

  return {
    windows: state.windows,
    activeId,
    openApp,
    closeApp,
    minimizeApp,
    focusApp,
    toggleMaximize,
    moveApp,
    resizeApp,
    toggleTaskbarApp,
  }
}
