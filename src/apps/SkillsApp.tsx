import { useState } from "react"
import { capabilities, softwareSkills } from "../data/portfolio"
import { PixelIcon } from "../components/PixelIcon"

type SkillTab = "software" | "capabilities"

export function SkillsApp() {
  const [tab, setTab] = useState<SkillTab>("software")

  return (
    <div className="skills-app">
      <header className="control-panel-heading">
        <PixelIcon name="skills" size={48} />
        <div>
          <h1>Skills & Capabilities</h1>
          <p>The tools I use and the systems work I do with them.</p>
        </div>
      </header>
      <div className="xp-tabs" role="tablist" aria-label="Skill groups">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "software"}
          onClick={() => setTab("software")}
        >
          Software
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "capabilities"}
          onClick={() => setTab("capabilities")}
        >
          Capabilities
        </button>
      </div>
      <section className="skill-panel" role="tabpanel">
        {tab === "software" ? (
          <div className="software-grid">
            {softwareSkills.map((skill, index) => (
              <div className="software-tile" key={skill}>
                <span className={`software-mark mark-${index % 6}`}>
                  {skill.slice(0, 2).toUpperCase()}
                </span>
                <strong>{skill}</strong>
                <small>Installed & ready</small>
              </div>
            ))}
          </div>
        ) : (
          <div className="capability-list">
            {capabilities.map((capability, index) => (
              <article key={capability.name}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h2>{capability.name}</h2>
                  <p>{capability.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
