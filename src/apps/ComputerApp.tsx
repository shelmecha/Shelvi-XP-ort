import { appDefinitions } from "../data/portfolio"
import type { PortfolioAppId } from "../types"
import { PixelIcon } from "../components/PixelIcon"

interface ComputerAppProps {
  onOpenApp: (id: PortfolioAppId) => void
}

const folders: PortfolioAppId[] = [
  "about",
  "projects",
  "skills",
  "services",
  "games",
  "contact",
]

export function ComputerApp({ onOpenApp }: ComputerAppProps) {
  return (
    <div className="computer-app">
      <div className="explorer-toolbar">
        <button type="button" disabled>
          ← Back
        </button>
        <button type="button" disabled>
          →
        </button>
        <div className="explorer-address">
          <span>Address</span>
          <strong>My Computer</strong>
        </div>
      </div>
      <div className="computer-body">
        <aside>
          <section>
            <h2>System Tasks</h2>
            <p>
              Explore Shelvi&apos;s work, play a game, or start a conversation.
            </p>
          </section>
          <section>
            <h2>Details</h2>
            <p>SHELVI-XP</p>
            <p>Professional portfolio system</p>
          </section>
        </aside>
        <main>
          <h1>Files Stored on This Computer</h1>
          <div className="computer-folders">
            {folders.map((id) => {
              const app = appDefinitions[id]
              return (
                <button
                  type="button"
                  key={id}
                  onDoubleClick={() => onOpenApp(id)}
                  onClick={() => onOpenApp(id)}
                >
                  <PixelIcon name={app.icon} size={43} />
                  <span>
                    <strong>{app.desktopLabel}</strong>
                    <small>{app.taskbarTitle}</small>
                  </span>
                </button>
              )
            })}
          </div>
          <h1>System Drive</h1>
          <div className="drive-tile">
            <PixelIcon name="computer" size={42} />
            <div>
              <strong>Portfolio (C:)</strong>
              <span>
                <i />
              </span>
              <small>Curiosity: 100% available</small>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
