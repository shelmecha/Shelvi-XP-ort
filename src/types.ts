export type PortfolioAppId = "about" | "projects" | "project-preview" | "skills" | "services" | "games" | "contact" | "computer" | "recycle" | "retro-chess" | "retro-snake" | "space-impact"

export type IconName = PortfolioAppId | "preview" | "folder" | "document" | "external" | "start" | "volume" | "network"

export type AppPresentation = "browser" | "explorer" | "control-panel" | "games" | "mail" | "computer" | "dialog" | "game" | "preview"

export interface WindowBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface WindowMinimums {
  width: number
  height: number
}

export interface AppDefinition {
  id: PortfolioAppId
  title: string
  taskbarTitle: string
  desktopLabel: string
  icon: IconName
  presentation: AppPresentation
  initialBounds: WindowBounds
  minimums: WindowMinimums
  fixedAspect?: number
}

export interface WindowState extends WindowBounds {
  id: PortfolioAppId
  open: boolean
  minimized: boolean
  maximized: boolean
  zIndex: number
}

export type ProjectCategory = "Software" | "Web Development" | "HubSpot" | "Upcoming"

export type ProjectPreviewStatus = "gallery" | "case-study" | "concept"

export interface ProjectMedia {
  src: string
  alt: string
  caption?: string
}

export interface Project {
  id: string
  name: string
  category: ProjectCategory
  summary: string
  details: string
  tools: string[]
  metric?: string
  status: "Published" | "In progress"
  notionUrl: string
  previewImages: ProjectMedia[]
  previewStatus: ProjectPreviewStatus
  livePreviewUrl?: string
}

export interface Service {
  id: string
  name: string
  price: string
  category: string
  description: string
}

export interface Capability {
  name: string
  description: string
}

export interface GameDefinition {
  id: Extract<PortfolioAppId, "retro-chess" | "retro-snake" | "space-impact">
  name: string
  tagline: string
  controls: string
  path: string
  palette: string
  licenseNote?: string
}
