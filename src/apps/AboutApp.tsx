import shelviPortrait from "../assets/shelvi-portrait.webp"
import { contactEmail, creativePortfolioUrl, portfolioSourceUrl } from "../data/portfolio"
import type { PortfolioAppId } from "../types"
import { PixelIcon } from "../components/PixelIcon"

interface AboutAppProps {
  onOpenApp: (id: PortfolioAppId) => void
}

export function AboutApp({ onOpenApp }: AboutAppProps) {
  return (
    <div className="about-app">
      <div className="browser-toolbar" aria-label="Browser toolbar">
        <button type="button" disabled>
          ← Back
        </button>
        <button type="button" disabled>
          →
        </button>
        <button type="button" onClick={() => onOpenApp("about")}>
          ↻ Refresh
        </button>
        <div className="browser-address">
          <span>Address</span>
          <strong>portfolio://shelvi/about</strong>
        </div>
      </div>
      <main className="about-page">
        <section className="about-hero">
          <div className="about-copy">
            <p className="eyebrow">HELLO, WORLD.</p>
            <h1>Hi, I&apos;m Shelvi.</h1>
            <p className="about-lead">
              I&apos;m a <strong>RevOps Architect</strong>. I build systems that
              make messy things run cleanly.
            </p>
            <p>
              Give me a process held together by spreadsheets, memory, and
              manual chasing, and I&apos;ll turn it into something that runs on
              triggers, logic, and clear ownership.
            </p>
            <div className="about-actions">
              <button
                className="xp-button primary"
                type="button"
                onClick={() => onOpenApp("projects")}
              >
                Explore my work
              </button>
              <a
                className="xp-button"
                href={`mailto:${contactEmail}?subject=Let%27s%20work%20together`}
              >
                Email me
              </a>
            </div>
          </div>
          <figure className="portrait-frame">
            <img src={shelviPortrait} alt="Portrait of Shelvi Alferez" />
            <figcaption>Shelvi Alferez · RevOps Architect</figcaption>
          </figure>
        </section>
        <section className="about-results" aria-labelledby="results-title">
          <div>
            <span className="section-kicker">WHAT I FIX</span>
            <h2 id="results-title">
              From fragile process to dependable system.
            </h2>
          </div>
          <ul>
            <li>
              <strong>Clear ownership</strong>
              <span>Everyone knows who acts next.</span>
            </li>
            <li>
              <strong>Smart automation</strong>
              <span>Machines handle the repeatable work.</span>
            </li>
            <li>
              <strong>Trusted reporting</strong>
              <span>Numbers reflect how work really moves.</span>
            </li>
          </ul>
        </section>
        <footer className="about-source">
          <div>
            <PixelIcon name="external" size={22} />
            <a href={portfolioSourceUrl} target="_blank" rel="noreferrer">
              View the published portfolio source
            </a>
          </div>
          <div>
            <PixelIcon name="external" size={22} />
            <a href={creativePortfolioUrl} target="_blank" rel="noreferrer">
              Shelvi&apos;s Creative Portfolio
            </a>
          </div>
        </footer>
      </main>
    </div>
  )
}
