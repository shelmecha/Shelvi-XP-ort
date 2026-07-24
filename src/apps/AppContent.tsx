import { projects } from "../data/portfolio"
import type { PortfolioAppId } from "../types"
import { AboutApp } from "./AboutApp"
import { ComputerApp } from "./ComputerApp"
import { ContactApp } from "./ContactApp"
import { GameFrameApp } from "./GameFrameApp"
import { GamesApp } from "./GamesApp"
import { ProjectsApp } from "./ProjectsApp"
import { ProjectPreviewApp } from "./ProjectPreviewApp"
import { RecycleBinApp } from "./RecycleBinApp"
import { ServicesApp } from "./ServicesApp"
import { SkillsApp } from "./SkillsApp"

interface AppContentProps {
  id: PortfolioAppId
  onOpenApp: (id: PortfolioAppId) => void
  onOpenProjectPreview: (projectId: string) => void
  previewProjectId: string
  mobile: boolean
}

export function AppContent({
  id,
  onOpenApp,
  onOpenProjectPreview,
  previewProjectId,
  mobile,
}: AppContentProps) {
  switch (id) {
    case "about":
      return <AboutApp onOpenApp={onOpenApp} />
    case "projects":
      return <ProjectsApp onOpenPreview={onOpenProjectPreview} />
    case "project-preview": {
      const project =
        projects.find((item) => item.id === previewProjectId) ?? projects[0]
      return (
        <ProjectPreviewApp key={project.id} project={project} mobile={mobile} />
      )
    }
    case "skills":
      return <SkillsApp />
    case "services":
      return <ServicesApp />
    case "games":
      return <GamesApp onOpenApp={onOpenApp} />
    case "contact":
      return <ContactApp />
    case "computer":
      return <ComputerApp onOpenApp={onOpenApp} />
    case "recycle":
      return <RecycleBinApp />
    case "retro-chess":
    case "retro-snake":
    case "space-impact":
      return <GameFrameApp gameId={id} />
  }
}
