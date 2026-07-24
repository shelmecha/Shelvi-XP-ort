import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react"
import { PixelIcon } from "./PixelIcon"
import type { AppDefinition, WindowBounds, WindowState } from "../types"
import { TASKBAR_HEIGHT } from "../windows/windowState"

type ResizeDirection = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw"

interface XPWindowProps {
  definition: AppDefinition
  state: WindowState
  active: boolean
  mobile: boolean
  children: ReactNode
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
  onFocus: () => void
  onMove: (x: number, y: number) => void
  onResize: (bounds: WindowBounds) => void
}

const resizeDirections: ResizeDirection[] = [
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
  "nw",
]

export function XPWindow({
  definition,
  state,
  active,
  mobile,
  children,
  onClose,
  onMinimize,
  onToggleMaximize,
  onFocus,
  onMove,
  onResize,
}: XPWindowProps) {
  if (!state.open) return null

  const maximized = state.maximized || mobile
  const style: CSSProperties = maximized
    ? {
        left: 0,
        top: 0,
        width: "100vw",
        height: `calc(100dvh - ${mobile ? 36 : TASKBAR_HEIGHT}px)`,
        zIndex: state.zIndex,
        ...(state.minimized ? { display: "none" } : {}),
      }
    : {
        left: state.x,
        top: state.y,
        width: state.width,
        height: state.height,
        zIndex: state.zIndex,
        ...(state.minimized ? { display: "none" } : {}),
      }

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (maximized || event.button !== 0 || (event.target as HTMLElement).closest("button")) return
    event.preventDefault()
    const target = event.currentTarget
    target.setPointerCapture(event.nativeEvent.pointerId)
    onFocus()
    const startX = event.clientX
    const startY = event.clientY
    const originX = state.x
    const originY = state.y

    const move = (pointerEvent: PointerEvent) => {
      onMove(
        originX + pointerEvent.clientX - startX,
        originY + pointerEvent.clientY - startY,
      )
    }
    const stop = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", stop, { once: true })
    window.addEventListener("pointercancel", stop, { once: true })
  }

  const startResize = (
    direction: ResizeDirection,
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (maximized || event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const target = event.currentTarget
    target.setPointerCapture(event.nativeEvent.pointerId)
    onFocus()
    const startX = event.clientX
    const startY = event.clientY
    const origin = {
      x: state.x,
      y: state.y,
      width: state.width,
      height: state.height,
    }
    const minimums = definition.minimums

    const move = (pointerEvent: PointerEvent) => {
      const dx = pointerEvent.clientX - startX
      const dy = pointerEvent.clientY - startY
      const next = { ...origin }

      if (direction.includes("e")) next.width = origin.width + dx
      if (direction.includes("s")) next.height = origin.height + dy
      if (direction.includes("w")) {
        next.width = origin.width - dx
        next.x = origin.x + dx
      }
      if (direction.includes("n")) {
        next.height = origin.height - dy
        next.y = origin.y + dy
      }
      if (next.width < minimums.width) {
        if (direction.includes("w"))
          next.x = origin.x + origin.width - minimums.width
        next.width = minimums.width
      }
      if (next.height < minimums.height) {
        if (direction.includes("n"))
          next.y = origin.y + origin.height - minimums.height
        next.height = minimums.height
      }
      onResize(next)
    }
    const stop = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", stop, { once: true })
    window.addEventListener("pointercancel", stop, { once: true })
  }

  return (
    <section
      className={`xp-window presentation-${definition.presentation} ${
        active ? "is-active" : "is-inactive"
      } ${maximized ? "is-maximized" : ""}`}
      style={style}
      role="dialog"
      aria-label={definition.title}
      onPointerDown={onFocus}
      data-app-id={definition.id}
    >
      <header
        className="xp-titlebar"
        onPointerDown={startDrag}
        onDoubleClick={() => !mobile && onToggleMaximize()}
      >
        <button
          type="button"
          className="xp-titlebar-icon"
          aria-label={`Application menu for ${definition.taskbarTitle}`}
          title="Double-click to close"
          onPointerDown={(event) => event.stopPropagation()}
          onDoubleClick={(event) => {
            event.stopPropagation()
            onClose()
          }}
        >
          <PixelIcon name={definition.icon} size={16} />
        </button>
        <span className="xp-titlebar-text">{definition.title}</span>
        <div className="xp-window-controls">
          <button
            type="button"
            aria-label={`Minimize ${definition.taskbarTitle}`}
            onClick={onMinimize}
          >
            <span className="control-minimize" />
          </button>
          <button
            type="button"
            aria-label={`${
              state.maximized ? "Restore" : "Maximize"
            } ${definition.taskbarTitle}`}
            onClick={onToggleMaximize}
            disabled={mobile}
          >
            <span
              className={
                state.maximized ? "control-restore" : "control-maximize"
              }
            />
          </button>
          <button
            className="close-button"
            type="button"
            aria-label={`Close ${definition.taskbarTitle}`}
            onClick={onClose}
          >
            <span className="control-close" />
          </button>
        </div>
      </header>
      <nav
        className="xp-menubar"
        aria-label={`${definition.taskbarTitle} menu`}
      >
        <button type="button">File</button>
        <button type="button">Edit</button>
        <button type="button">View</button>
        <button type="button">Favorites</button>
        <button type="button">Help</button>
      </nav>
      <div className={`xp-window-content app-${definition.id}`}>{children}</div>
      <footer className="xp-statusbar">
        <span>Ready</span>
        <span className="status-zone">Shelvi&apos;s Portfolio</span>
      </footer>
      {!maximized &&
        resizeDirections.map((direction) => (
          <div
            key={direction}
            className={`resize-handle resize-${direction}`}
            aria-hidden="true"
            onPointerDown={(event) => startResize(direction, event)}
          />
        ))}
    </section>
  )
}
