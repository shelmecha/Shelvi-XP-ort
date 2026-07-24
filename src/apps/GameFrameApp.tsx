import { games } from "../data/portfolio"
import type { GameDefinition } from "../types"

interface GameFrameAppProps {
  gameId: GameDefinition["id"]
}

export function GameFrameApp({ gameId }: GameFrameAppProps) {
  const game = games.find((item) => item.id === gameId)
  if (!game) return null
  const source = `${import.meta.env.BASE_URL}${game.path}`

  return (
    <div className="game-frame-app">
      <div className="game-frame-stage">
        <iframe
          src={source}
          title={game.name}
          sandbox="allow-scripts allow-same-origin"
          allow="autoplay"
          loading="eager"
        />
      </div>
      <div className="game-frame-note">
        <span>{game.controls}</span>
        {game.licenseNote && (
          <a
            href={`${import.meta.env.BASE_URL}games/retro-chess/LICENSE-GPL-3.0.txt`}
            target="_blank"
            rel="noreferrer"
          >
            GPLv3 notice
          </a>
        )}
      </div>
    </div>
  )
}
