import { useEffect } from "react"

export type PowerDialogMode = "logoff" | "shutdown"

interface PowerDialogProps {
  mode: PowerDialogMode
  onCancel: () => void
  onLogOff: () => void
  onSwitchUser: () => void
  onRestart: () => void
  onShutDown: () => void
}

export function PowerDialog({
  mode,
  onCancel,
  onLogOff,
  onSwitchUser,
  onRestart,
  onShutDown,
}: PowerDialogProps) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [onCancel])

  const logoff = mode === "logoff"

  return (
    <div className="power-dialog-backdrop">
      <section
        className="power-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="power-dialog-title"
      >
        <header>
          <span id="power-dialog-title">
            {logoff ? "Log Off Windows" : "Turn off computer"}
          </span>
          <strong>portfolio<sup>XP</sup></strong>
        </header>
        <div className="power-dialog-body">
          <p>
            {logoff
              ? "What do you want the portfolio to do?"
              : "What do you want the computer to do?"}
          </p>
          <div className="power-options">
            {logoff ? (
              <>
                <button type="button" onClick={onSwitchUser}>
                  <span className="power-option-icon switch-user-icon" aria-hidden="true">S</span>
                  <strong>Switch User</strong>
                </button>
                <button type="button" onClick={onLogOff}>
                  <span className="power-option-icon log-off-option" aria-hidden="true">↪</span>
                  <strong>Log Off</strong>
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={onShutDown}>
                  <span className="power-option-icon turn-off-icon" aria-hidden="true">⏻</span>
                  <strong>Turn Off</strong>
                </button>
                <button type="button" onClick={onRestart}>
                  <span className="power-option-icon restart-icon" aria-hidden="true">↻</span>
                  <strong>Restart</strong>
                </button>
              </>
            )}
          </div>
        </div>
        <footer>
          <button type="button" autoFocus onClick={onCancel}>Cancel</button>
        </footer>
      </section>
    </div>
  )
}
