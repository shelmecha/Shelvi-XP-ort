import { useMemo, useState } from "react"
import { projectCategories, projects } from "../data/portfolio"
import type { Project, ProjectCategory } from "../types"
import { PixelIcon } from "../components/PixelIcon"
import { ProjectMediaPreview } from "./ProjectMediaPreview"

interface ProjectsAppProps {
  onOpenPreview: (projectId: string) => void
}

export function ProjectsApp({ onOpenPreview }: ProjectsAppProps) {
  const [category, setCategory] = useState<ProjectCategory>("Software")
  const visibleProjects = useMemo(
    () => projects.filter((project) => project.category === category),
    [category],
  )
  const [selectedId, setSelectedId] = useState(projects[0].id)
  const selected =
    visibleProjects.find((project) => project.id === selectedId) ??
    visibleProjects[0]

  const chooseCategory = (nextCategory: ProjectCategory) => {
    setCategory(nextCategory)
    const first = projects.find((project) => project.category === nextCategory)
    if (first) setSelectedId(first.id)
  }

  return (
    <div className="projects-app">
      <div className="explorer-toolbar">
        <button type="button" disabled>
          ← Back
        </button>
        <button type="button" disabled>
          →
        </button>
        <span className="toolbar-separator" />
        <button type="button">⌕ Search</button>
        <button type="button">▦ Folders</button>
        <div className="explorer-address">
          <span>Address</span>
          <strong>My Projects</strong>
        </div>
      </div>
      <div className="projects-layout">
        <aside className="explorer-sidebar">
          <section>
            <h2>Project Categories</h2>
            {projectCategories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "is-current" : ""}
                onClick={() => chooseCategory(item)}
              >
                <PixelIcon name="folder" size={20} />
                {item}
              </button>
            ))}
          </section>
          <section className="explorer-help">
            <h2>Details</h2>
            <p>
              {visibleProjects.length} item
              {visibleProjects.length === 1 ? "" : "s"}
            </p>
            <p>Choose a project to preview its story and tools.</p>
          </section>
        </aside>
        <main className="project-browser">
          <div
            className="project-list"
            role="listbox"
            aria-label={`${category} projects`}
          >
            {visibleProjects.map((project) => (
              <ProjectRow
                key={project.id}
                project={project}
                selected={selected?.id === project.id}
                onSelect={() => setSelectedId(project.id)}
              />
            ))}
          </div>
          {selected && (
            <ProjectDetails project={selected} onOpenPreview={onOpenPreview} />
          )}
        </main>
      </div>
    </div>
  )
}

interface ProjectRowProps {
  project: Project
  selected: boolean
  onSelect: () => void
}

function ProjectRow({ project, selected, onSelect }: ProjectRowProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      className={`project-row ${selected ? "is-selected" : ""}`}
      onClick={onSelect}
    >
      <PixelIcon
        name={project.status === "In progress" ? "folder" : "document"}
        size={34}
      />
      <span>
        <strong>{project.name}</strong>
        <small>{project.summary}</small>
      </span>
      <em>{project.status}</em>
    </button>
  )
}

function ProjectDetails({
  project,
  onOpenPreview,
}: {
  project: Project
  onOpenPreview: (projectId: string) => void
}) {
  return (
    <article className="project-details">
      <div className="project-details-heading">
        <PixelIcon name="document" size={42} />
        <div>
          <span>{project.category}</span>
          <h2>{project.name}</h2>
        </div>
      </div>
      <ProjectMediaPreview project={project} compact />
      <p>{project.details}</p>
      {project.metric && <div className="project-metric">{project.metric}</div>}
      <div className="project-tags">
        {project.tools.map((tool) => (
          <span key={tool}>{tool}</span>
        ))}
      </div>
      <div className="project-detail-actions">
        <button
          className="xp-button primary"
          type="button"
          onClick={() => onOpenPreview(project.id)}
        >
          Open Preview
        </button>
        <a
          className="xp-button"
          href={project.notionUrl}
          target="_blank"
          rel="noreferrer"
        >
          View full project ↗
        </a>
      </div>
    </article>
  )
}
