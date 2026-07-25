import { useEffect, useState } from "react"
import shelviPortrait from "../assets/shelvi-portrait.webp"

export type WelcomeMode =
  | "startup"
  | "post"
  | "booting"
  | "login"
  | "signing-in"
  | "logging-off"
  | "shutdown"

interface WelcomeScreenProps {
  mode: WelcomeMode
  soundEnabled: boolean
  onStart: (withSound: boolean) => void
  onLogin: () => void
  onRestart: () => void
}

function PortfolioBrand() {
  return (
    <div className="startup-brand" aria-label="Shelvi portfolio XP">
      <span className="startup-monogram" aria-hidden="true">S</span>
      <div>
        <span>Shelvi</span>
        <strong>portfolio<sup>XP</sup></strong>
      </div>
    </div>
  )
}

/** Full installed memory reported by the POST screen, in KB. */
const POST_MEMORY_KB = 524_288
const POST_LINE_MS = 150

const postLines = [
  { text: "Luna Core BIOS v2.03  ·  RevOps Systems Edition" },
  { text: "Copyright (C) 2001, Shelvi Portfolio Systems Inc." },
  { spacer: true },
  { text: "Main Processor      : RevOps Architect @ 3.20 GHz" },
  { text: "Memory Test         :", memory: true },
  { spacer: true },
  { text: "Detecting IDE Primary Master   ... HUBSPOT-OPS-01" },
  { text: "Detecting IDE Primary Slave    ... NOTION-DOCS-04" },
  { text: "Detecting IDE Secondary Master ... AUTOMATION-RIG" },
  { text: "Detecting IDE Secondary Slave  ... None" },
  { spacer: true },
  { text: "Verifying DMI Pool Data ......... OK" },
  { text: "Booting from Hard Disk ..." },
] as const

/** Award-style POST screen that reveals its report line by line. */
function BiosPost() {
  const [shown, setShown] = useState(1)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setShown((count) => {
        if (count >= postLines.length) {
          window.clearInterval(timer)
          return count
        }
        return count + 1
      })
    }, POST_LINE_MS)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section
      className="post-screen"
      role="status"
      aria-label="System power-on self test"
    >
      <div className="post-report">
        {postLines.slice(0, shown).map((line, index) =>
          "spacer" in line ? (
            <div className="post-spacer" key={`gap-${index}`} aria-hidden="true" />
          ) : (
            <p key={line.text}>
              {line.text}
              {"memory" in line && (
                <span className="post-memory">
                  {" "}
                  {POST_MEMORY_KB.toLocaleString("en-US")}K OK
                </span>
              )}
              {index === shown - 1 && (
                <span className="post-cursor" aria-hidden="true" />
              )}
            </p>
          ),
        )}
      </div>
      <p className="post-hint">
        Press DEL to enter SETUP, F12 to select boot device
      </p>
    </section>
  )
}

function WelcomeFlag() {
  return (
    <svg className="xp-flag" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M1 3.5C5 2 8 4.5 12 3.5V11C8 12 5 9.5 1 11V3.5Z" fill="#ed1c24" />
      <path d="M12 3.5C16 2.5 19 5 23 3.5V11C19 12 16 9.5 12 11V3.5Z" fill="#3bb44a" />
      <path d="M1 11C5 9.5 8 12 12 11V18.5C8 19.5 5 17 1 18.5V11Z" fill="#00a4ef" />
      <path d="M12 11C16 10 19 12.5 23 11V18.5C19 19.5 16 17 12 18.5V11Z" fill="#ffb900" />
    </svg>
  )
}

export function WelcomeScreen({
  mode,
  soundEnabled,
  onStart,
  onLogin,
  onRestart,
}: WelcomeScreenProps) {
  if (mode === "shutdown") {
    return (
      <div
        className="shutdown-screen"
        role="dialog"
        aria-label="Portfolio turned off"
      >
        <PortfolioBrand />
        <p>It is now safe to explore something new.</p>
        <button type="button" onClick={onRestart}>Restart portfolio</button>
      </div>
    )
  }

  if (mode === "post") {
    return <BiosPost />
  }

  // Manual gate, reached after a restart: re-arms audio with a real click.
  if (mode === "startup") {
    return (
      <section
        className="startup-screen"
        role="dialog"
        aria-modal="true"
        aria-label="Shelvi portfolio XP"
      >
        <div className="startup-standby" aria-hidden="true">
          <span className="startup-led" />
          No signal — monitor on standby
        </div>
        <PortfolioBrand />
        <p>RevOps systems edition</p>
        <div className="startup-actions">
          <button
            type="button"
            className="startup-primary"
            autoFocus
            onClick={() => onStart(true)}
          >
            Start with sound
          </button>
          <button type="button" onClick={() => onStart(false)}>
            Continue silently
          </button>
        </div>
        <small>Boots like the real thing — POST, splash, then Welcome.</small>
      </section>
    )
  }

  if (mode === "booting") {
    return (
      <section
        className="boot-screen"
        role="dialog"
        aria-modal="true"
        aria-label="Starting Shelvi portfolio XP"
      >
        <div className="boot-stage">
          <PortfolioBrand />
          <p>Starting up...</p>
          <div
            className="startup-progress is-running"
            role="progressbar"
            aria-label="Starting Shelvi portfolio"
          >
            <span /><span /><span />
          </div>
        </div>
        <footer className="boot-footer">
          <span>Shelvi Portfolio Systems</span>
          <small>RevOps Architect · Systems that run cleanly</small>
        </footer>
      </section>
    )
  }

  const signingIn = mode === "signing-in"
  const loggingOff = mode === "logging-off"
  return (
    <section
      className="login-screen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
    >
      <header>
        <WelcomeFlag />
        <PortfolioBrand />
      </header>
      <div className="login-screen-body">
        <div className="login-stripe" aria-hidden="true" />
        <div className="login-content">
          <div className="login-message">
            <h1 id="login-title">
              {loggingOff ? "Logging off..." : signingIn ? "Welcome" : "To begin, click your user name"}
            </h1>
            <p>
              {loggingOff
                ? "Saving your portfolio session"
                : signingIn
                  ? "Loading your personal settings..."
                  : ""}
            </p>
          </div>
          <div className="login-users">
            {!loggingOff && (
              <button
                type="button"
                className={`login-profile ${signingIn ? "is-loading" : ""}`}
                autoFocus={!signingIn}
                onClick={onLogin}
                disabled={signingIn}
              >
                <img src={shelviPortrait} alt="" />
                <span>
                  <strong>Shelvi Alferez</strong>
                  <small>
                    {signingIn
                      ? "Loading..."
                      : soundEnabled
                        ? "Sound is on"
                        : "Sound is off"}
                  </small>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
      <footer>
        <span className="login-footer-power" aria-hidden="true">
          <i className="login-power-icon" />
          Turn off computer
        </span>
        <span className="login-footer-text">
          RevOps Architect &middot; Systems that run cleanly
        </span>
      </footer>
    </section>
  )
}
