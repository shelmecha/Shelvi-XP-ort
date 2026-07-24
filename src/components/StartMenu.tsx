import { useState } from "react"
import shelviPortrait from "../assets/shelvi-portrait.webp"
import {
  appDefinitions,
  contactEmail,
  desktopAppIds,
  primaryAppIds,
} from "../data/portfolio"
import type { PortfolioAppId } from "../types"
import { PixelIcon } from "./PixelIcon"

interface StartMenuProps {
  onOpenApp: (id: PortfolioAppId) => void
  onClose: () => void
  onLogOff: () => void
  onTurnOff: () => void
}

export function StartMenu({
  onOpenApp,
  onClose,
  onLogOff,
  onTurnOff,
}: StartMenuProps) {
  const [allProgramsOpen, setAllProgramsOpen] = useState(false)
  const programIds: PortfolioAppId[] = [
    ...desktopAppIds,
    "retro-chess",
    "retro-snake",
    "space-impact",
  ]

  const launch = (id: PortfolioAppId) => {
    onOpenApp(id)
    onClose()
  }

  return (
    <div className="start-menu" role="menu" aria-label="Start menu">
      <header className="start-menu-header">
        <img src={shelviPortrait} alt="Shelvi Alferez" />
        <div>
          <strong>Shelvi Alferez</strong>
          <span>RevOps Architect</span>
        </div>
      </header>
      <div className="start-menu-columns">
        <div className="start-menu-primary">
          {primaryAppIds.map((id) => {
            const app = appDefinitions[id]
            return (
              <button
                type="button"
                role="menuitem"
                key={id}
                onClick={() => launch(id)}
              >
                <PixelIcon name={app.icon} size={34} />
                <span>
                  <strong>{app.desktopLabel}</strong>
                  <small>
                    {id === "games"
                      ? "Three playable classics"
                      : app.taskbarTitle}
                  </small>
                </span>
              </button>
            )
          })}
          <div className="start-menu-programs-divider" />
          <button
            type="button"
            role="menuitem"
            className="all-programs-button"
            aria-haspopup="menu"
            aria-expanded={allProgramsOpen}
            onClick={() => setAllProgramsOpen(true)}
            onMouseEnter={() => setAllProgramsOpen(true)}
            onFocus={() => setAllProgramsOpen(true)}
          >
            <span className="all-programs-label">All Programs</span>
            <span className="all-programs-arrow" aria-hidden="true">▶</span>
          </button>
          {allProgramsOpen && (
            <div
              className="all-programs-menu"
              role="menu"
              aria-label="All Programs"
            >
              {programIds.map((id) => {
                const app = appDefinitions[id]
                return (
                  <button
                    type="button"
                    role="menuitem"
                    key={id}
                    onClick={() => launch(id)}
                  >
                    <PixelIcon name={app.icon} size={20} />
                    <span>{app.desktopLabel}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
        <div className="start-menu-secondary">
          {([
            "computer",
            "projects",
            "services",
            "contact",
          ] as PortfolioAppId[]).map((id) => {
            const app = appDefinitions[id]
            return (
              <button
                type="button"
                role="menuitem"
                key={id}
                onClick={() => launch(id)}
              >
                <PixelIcon name={app.icon} size={24} />
                <span>{app.desktopLabel}</span>
              </button>
            )
          })}
          <div className="start-menu-divider" />
          <a href={`mailto:${contactEmail}`} role="menuitem">
            <PixelIcon name="contact" size={24} />
            <span>Send an email</span>
          </a>
        </div>
      </div>
      <footer className="start-menu-footer">
        <button type="button" onClick={onLogOff}>
          <span className="footer-icon logoff-icon">↪</span> Log Off
        </button>
        <button type="button" onClick={onTurnOff}>
          <span className="footer-icon power-icon">⏻</span> Turn Off Computer
        </button>
      </footer>
    </div>
  )
}
