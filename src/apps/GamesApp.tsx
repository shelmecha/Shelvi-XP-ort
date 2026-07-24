import { games } from "../data/portfolio"
import type { PortfolioAppId } from "../types"
import { PixelIcon } from "../components/PixelIcon"

interface GamesAppProps {
  onOpenApp: (id: PortfolioAppId) => void
}

export function GamesApp({ onOpenApp }: GamesAppProps) {
  return (
    <div className="games-app">
      <header>
        <div>
          <span>GAME LIBRARY</span>
          <h1>Take a five-minute break.</h1>
        </div>
        <p>
          Three tiny desktop games, rebuilt to play safely inside your browser.
        </p>
      </header>
      <div className="game-library">
        {games.map((game) => (
          <article className={`game-card game-${game.palette}`} key={game.id}>
            <PixelIcon name={game.id} size={62} />
            <div>
              <h2>{game.name}</h2>
              <p>{game.tagline}</p>
              <small>{game.controls}</small>
            </div>
            <button
              className="xp-button primary"
              type="button"
              onClick={() => onOpenApp(game.id)}
            >
              Play now
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
