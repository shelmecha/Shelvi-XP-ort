import { useState } from "react"
import type { Project } from "../types"

interface ProjectMediaPreviewProps {
  project: Project
  compact?: boolean
}

export function ProjectMediaPreview({
  project,
  compact = false,
}: ProjectMediaPreviewProps) {
  const [gallery, setGallery] = useState({ projectId: project.id, index: 0 })
  const imageCount = project.previewImages.length
  const imageIndex = gallery.projectId === project.id ? gallery.index : 0
  const image = project.previewImages[imageIndex]

  const move = (direction: -1 | 1) => {
    if (imageCount < 2) return
    setGallery({
      projectId: project.id,
      index: (imageIndex + direction + imageCount) % imageCount,
    })
  }

  return (
    <section
      className={`project-media ${compact ? "is-compact" : ""}`}
      aria-label={`${project.name} preview gallery`}
    >
      <div className="project-media-surface">
        {image ? (
          <img src={image.src} alt={image.alt} loading="lazy" />
        ) : (
          <ProjectPreviewFallback project={project} />
        )}
        {imageCount > 1 && (
          <div className="project-media-controls">
            <button
              type="button"
              aria-label="Previous preview image"
              onClick={() => move(-1)}
            >
              ‹
            </button>
            <span aria-live="polite">
              {imageIndex + 1} / {imageCount}
            </span>
            <button
              type="button"
              aria-label="Next preview image"
              onClick={() => move(1)}
            >
              ›
            </button>
          </div>
        )}
      </div>
      <div className="project-media-caption">
        <span>
          {imageCount > 0 ? `${imageIndex + 1} of ${imageCount}` : "Preview"}
        </span>
        <p>
          {image?.caption ??
            (project.previewStatus === "concept"
              ? "Concept cover — work in progress."
              : "Sanitized case-study diagram — no private customer data shown.")}
        </p>
      </div>
    </section>
  )
}

function ProjectPreviewFallback({ project }: { project: Project }) {
  if (project.previewStatus === "concept") {
    return (
      <div
        className="project-concept-cover"
        role="img"
        aria-label={`${project.name} concept cover`}
      >
        <span>UPCOMING</span>
        <strong>{project.name}</strong>
        <small>WORK IN PROGRESS</small>
      </div>
    )
  }

  return (
    <div
      className="project-case-diagram"
      role="img"
      aria-label={`${project.name} sanitized workflow diagram`}
    >
      <span className="diagram-label">SANITIZED CASE STUDY</span>
      <div className="diagram-flow">
        <span>Intake</span>
        <i aria-hidden="true">→</i>
        <span>HubSpot</span>
        <i aria-hidden="true">→</i>
        <span>Owned action</span>
      </div>
      <strong>{project.name}</strong>
    </div>
  )
}
