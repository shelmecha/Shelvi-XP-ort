import { useEffect, useState } from "react"
import { appDefinitions } from "../data/portfolio"
import type { PortfolioAppId, WindowState } from "../types"
import { PixelIcon } from "./PixelIcon"
import { XPTooltip } from "./XPTooltip"

interface TaskbarProps {
  windows: Record<PortfolioAppId, WindowState>
  activeId?: PortfolioAppId
  startOpen: boolean
  soundEnabled: boolean
  onToggleStart: () => void
  onToggleWindow: (id: PortfolioAppId) => void
  onToggleSound: () => void
  onOpenContact: () => void
}

function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <time dateTime={now.toISOString()}>
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </time>
  )
}

export function Taskbar({
  windows,
  activeId,
  startOpen,
  soundEnabled,
  onToggleStart,
  onToggleWindow,
  onToggleSound,
  onOpenContact,
}: TaskbarProps) {
  const [showBalloon, setShowBalloon] = useState(false)
  const openWindows = Object.values(windows)
    .filter((item) => item.open)
    .sort((a, b) => a.zIndex - b.zIndex)

  useEffect(() => {
    if (window.sessionStorage.getItem("shelvi-xp-tray-notice") === "seen")
      return
    const timer = window.setTimeout(() => setShowBalloon(true), 2400)
    return () => window.clearTimeout(timer)
  }, [])

  const dismissBalloon = () => {
    setShowBalloon(false)
    window.sessionStorage.setItem("shelvi-xp-tray-notice", "seen")
  }

  return (
    <footer className="taskbar" aria-label="Windows taskbar" onContextMenu={(e) => e.preventDefault()}>
      <button
        className={`start-button ${startOpen ? "is-pressed" : ""}`}
        type="button"
        aria-expanded={startOpen}
        aria-label="Open Start menu"
        onClick={(event) => {
          event.stopPropagation()
          onToggleStart()
        }}
      >
        <PixelIcon name="start" size={20} />
        <span>start</span>
      </button>
      <div className="quick-launch" aria-hidden="true" />
      <div className="taskbar-apps" aria-label="Open applications">
        {openWindows.map((windowState) => {
          const app = appDefinitions[windowState.id]
          const active = activeId === windowState.id && !windowState.minimized
          return (
            <button
              className={`taskbar-app ${active ? "is-active" : ""}`}
              type="button"
              key={windowState.id}
              aria-label={`${active ? "Minimize" : "Open"} ${app.taskbarTitle}`}
              onClick={() => onToggleWindow(windowState.id)}
            >
              <PixelIcon name={app.icon} size={16} />
              <span>{app.taskbarTitle}</span>
            </button>
          )
        })}
      </div>
      <div className="system-tray">
        <XPTooltip text={soundEnabled ? "Volume: On" : "Volume: Muted"}>
          <button
            className={soundEnabled ? "sound-on" : ""}
            type="button"
            aria-label={`${soundEnabled ? "Disable" : "Enable"} interface sounds`}
            onClick={onToggleSound}
          >
            <PixelIcon name="volume" size={15} />
            {!soundEnabled && <span className="muted-mark">×</span>}
          </button>
        </XPTooltip>
        <XPTooltip text="Portfolio notification">
          <button
            type="button"
            aria-label="Show portfolio notification"
            onClick={() => setShowBalloon(true)}
          >
            <PixelIcon name="network" size={15} />
          </button>
        </XPTooltip>
        <Clock />
      </div>
      {showBalloon && !startOpen && (
        <aside className="tray-balloon" role="status" aria-live="polite">
          <button
            type="button"
            className="tray-balloon-close"
            aria-label="Dismiss portfolio notification"
            onClick={dismissBalloon}
          >
            ×
          </button>
          <strong>Welcome to Shelvi&apos;s portfolio</strong>
          <p>Open Start or double-click a desktop icon to explore.</p>
          <button
            type="button"
            className="tray-balloon-action"
            onClick={() => {
              dismissBalloon()
              onOpenContact()
            }}
          >
            Contact Shelvi
          </button>
        </aside>
      )}
    </footer>
  )
}
