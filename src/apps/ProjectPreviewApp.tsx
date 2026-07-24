import { useState } from "react"
import type { Project } from "../types"
import { ProjectMediaPreview } from "./ProjectMediaPreview"

interface ProjectPreviewAppProps {
  project: Project
  mobile: boolean
}

export function ProjectPreviewApp({ project, mobile }: ProjectPreviewAppProps) {
  const canEmbed = Boolean(project.livePreviewUrl) && !mobile
  const [view, setView] = useState<"gallery" | "live">("gallery")

  return (
    <div className="project-preview-app">
      <div
        className="picture-toolbar"
        role="toolbar"
        aria-label="Preview tools"
      >
        <button
          type="button"
          className={view === "gallery" ? "is-current" : ""}
          onClick={() => setView("gallery")}
        >
          Picture preview
        </button>
        {canEmbed && (
          <button
            type="button"
            className={view === "live" ? "is-current" : ""}
            onClick={() => setView("live")}
          >
            Live demo
          </button>
        )}
        <span className="picture-toolbar-spacer" />
        <strong>{project.name}</strong>
      </div>

      {view === "live" && canEmbed && project.livePreviewUrl ? (
        <div className="live-preview-stage" data-testid="live-preview-stage">
          <iframe
            src={project.livePreviewUrl}
            title={`${project.name} live demo`}
            sandbox="allow-forms allow-popups allow-same-origin allow-scripts"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <div className="picture-preview-stage">
          <ProjectMediaPreview project={project} />
        </div>
      )}

      <footer className="project-preview-footer">
        <span>
          {project.previewStatus === "gallery"
            ? "Public project media"
            : "Safe portfolio preview"}
        </span>
        {project.livePreviewUrl && mobile && (
          <a
            className="xp-button primary"
            href={project.livePreviewUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open live demo ↗
          </a>
        )}
        <a
          className="xp-button"
          href={project.notionUrl}
          target="_blank"
          rel="noreferrer"
        >
          Full case study ↗
        </a>
      </footer>
    </div>
  )
}
