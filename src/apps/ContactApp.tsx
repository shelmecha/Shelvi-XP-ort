import { contactEmail, portfolioSourceUrl } from "../data/portfolio"
import { PixelIcon } from "../components/PixelIcon"

export function ContactApp() {
  return (
    <div className="contact-app">
      <aside>
        <PixelIcon name="contact" size={76} />
        <h1>Let&apos;s work together.</h1>
        <p>
          Tell me what feels manual, unreliable, or hard to report. That is
          usually where the system work begins.
        </p>
      </aside>
      <main>
        <div className="contact-field">
          <span>Email address</span>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </div>
        <div className="contact-field">
          <span>Best for</span>
          <p>
            RevOps architecture, HubSpot cleanup, automation, SOPs, reporting,
            and operational audits.
          </p>
        </div>
        <a
          className="xp-button primary contact-primary"
          href={`mailto:${contactEmail}?subject=Project%20inquiry%20from%20your%20XP%20portfolio`}
        >
          <PixelIcon name="contact" size={20} /> Send an email
        </a>
        <a
          className="source-link"
          href={portfolioSourceUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open my public Notion portfolio ↗
        </a>
        <p className="contact-honesty">
          This opens your email app—there is no fake form or tracking script.
        </p>
      </main>
    </div>
  )
}
