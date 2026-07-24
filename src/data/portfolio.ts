import type {
  AppDefinition,
  Capability,
  GameDefinition,
  PortfolioAppId,
  Project,
  ProjectCategory,
  Service,
} from "../types"
import retroInboxOne from "../assets/project-previews/retro-inbox-zero-1.webp"
import retroInboxTwo from "../assets/project-previews/retro-inbox-zero-2.webp"
import sniffFetchCover from "../assets/project-previews/sniff-fetch-1.webp"
import sniffFetchLive from "../assets/project-previews/sniff-fetch-live.webp"
import unitedFitnessCover from "../assets/project-previews/united-fitness-1.webp"
import unitedFitnessIntake from "../assets/project-previews/united-fitness-2.webp"

export const portfolioSourceUrl =
  "https://shelvialferez.notion.site/Hi-I-m-Shelvi-0a6c25fde13e8295b5cd01cbad5f44ab"

export const creativePortfolioUrl =
  "https://shelvialferez.notion.site"

export const contactEmail = "shelvimaealferez@gmail.com"

export const appDefinitions: Record<PortfolioAppId, AppDefinition> = {
  about: {
    id: "about",
    title: "About Shelvi - Windows Internet Explorer",
    taskbarTitle: "About Shelvi",
    desktopLabel: "About Shelvi",
    icon: "about",
    presentation: "browser",
    initialBounds: { x: 112, y: 54, width: 690, height: 510 },
    minimums: { width: 430, height: 330 },
  },
  projects: {
    id: "projects",
    title: "My Projects",
    taskbarTitle: "My Projects",
    desktopLabel: "My Projects",
    icon: "projects",
    presentation: "explorer",
    initialBounds: { x: 176, y: 78, width: 830, height: 570 },
    minimums: { width: 560, height: 390 },
  },
  "project-preview": {
    id: "project-preview",
    title: "Project Preview - Windows Picture and Fax Viewer",
    taskbarTitle: "Project Preview",
    desktopLabel: "Project Preview",
    icon: "preview",
    presentation: "preview",
    initialBounds: { x: 206, y: 58, width: 880, height: 610 },
    minimums: { width: 560, height: 420 },
  },
  skills: {
    id: "skills",
    title: "Skills & Capabilities",
    taskbarTitle: "Skills",
    desktopLabel: "My Skills",
    icon: "skills",
    presentation: "control-panel",
    initialBounds: { x: 228, y: 94, width: 690, height: 500 },
    minimums: { width: 480, height: 340 },
  },
  services: {
    id: "services",
    title: "Services Control Panel",
    taskbarTitle: "Services",
    desktopLabel: "Services",
    icon: "services",
    presentation: "control-panel",
    initialBounds: { x: 270, y: 110, width: 720, height: 510 },
    minimums: { width: 500, height: 360 },
  },
  games: {
    id: "games",
    title: "My Games",
    taskbarTitle: "My Games",
    desktopLabel: "My Games",
    icon: "games",
    presentation: "games",
    initialBounds: { x: 320, y: 84, width: 660, height: 470 },
    minimums: { width: 470, height: 340 },
  },
  contact: {
    id: "contact",
    title: "Contact Shelvi",
    taskbarTitle: "Contact",
    desktopLabel: "Contact Me",
    icon: "contact",
    presentation: "mail",
    initialBounds: { x: 366, y: 126, width: 520, height: 390 },
    minimums: { width: 410, height: 300 },
  },
  computer: {
    id: "computer",
    title: "My Computer",
    taskbarTitle: "My Computer",
    desktopLabel: "My Computer",
    icon: "computer",
    presentation: "computer",
    initialBounds: { x: 82, y: 102, width: 680, height: 480 },
    minimums: { width: 480, height: 340 },
  },
  recycle: {
    id: "recycle",
    title: "Recycle Bin",
    taskbarTitle: "Recycle Bin",
    desktopLabel: "Recycle Bin",
    icon: "recycle",
    presentation: "dialog",
    initialBounds: { x: 430, y: 170, width: 440, height: 310 },
    minimums: { width: 360, height: 260 },
  },
  "retro-chess": {
    id: "retro-chess",
    title: "Retro Chess",
    taskbarTitle: "Retro Chess",
    desktopLabel: "Retro Chess",
    icon: "retro-chess",
    presentation: "game",
    initialBounds: { x: 250, y: 72, width: 310, height: 424 },
    minimums: { width: 288, height: 390 },
    fixedAspect: 0.73,
  },
  "retro-snake": {
    id: "retro-snake",
    title: "Retro Snake",
    taskbarTitle: "Retro Snake",
    desktopLabel: "Retro Snake",
    icon: "retro-snake",
    presentation: "game",
    initialBounds: { x: 302, y: 116, width: 558, height: 390 },
    minimums: { width: 360, height: 270 },
  },
  "space-impact": {
    id: "space-impact",
    title: "Space Impact",
    taskbarTitle: "Space Impact",
    desktopLabel: "Space Impact",
    icon: "space-impact",
    presentation: "game",
    initialBounds: { x: 216, y: 82, width: 600, height: 430 },
    minimums: { width: 410, height: 320 },
  },
}

export const desktopAppIds: PortfolioAppId[] = [
  "computer",
  "about",
  "projects",
  "skills",
  "services",
  "games",
  "contact",
  "recycle",
]

export const primaryAppIds: PortfolioAppId[] = [
  "about",
  "projects",
  "skills",
  "services",
  "games",
  "contact",
]

export const softwareSkills = [
  "Notion",
  "HubSpot",
  "GitHub",
  "n8n",
  "Make",
  "Python",
  "Claude",
  "Vercel",
  "Supabase",
  "Codex",
  "Clay",
  "UX Pilot",
] as const

export const capabilities: Capability[] = [
  {
    name: "Systems Architecture",
    description:
      "Data models, taxonomy, pipeline logic, ownership rules, and cross-system design.",
  },
  {
    name: "Workflow Automation",
    description:
      "Make, n8n, and native automations with dependable triggers, conditions, and handoffs.",
  },
  {
    name: "AI-Enabled Operations",
    description:
      "LLM workflows and agents that automate judgment-heavy operational steps.",
  },
  {
    name: "Process Design & SOPs",
    description:
      "Turning tribal knowledge into structured, owned, escalation-ready processes.",
  },
  {
    name: "Data & Reporting",
    description:
      "Reliable dashboards, metric definitions, reporting layers, and data hygiene.",
  },
  {
    name: "Integration & Handoffs",
    description:
      "Connecting tools and teams across Sales, Operations, Finance, and Service.",
  },
]

export const projectCategories: ProjectCategory[] = [
  "Software",
  "Web Development",
  "HubSpot",
  "Upcoming",
]

export const projects: Project[] = [
  {
    id: "sniff-fetch",
    name: "Sniff & Fetch",
    category: "Software",
    summary: "Personal job discovery and qualification dashboard.",
    details:
      "Automates role discovery, filters opportunities, and turns a noisy job search into a focused operating queue.",
    tools: ["Automation", "Data", "Dashboard"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/Sniff-Fetch-3a1c25fde13e80adb1b0e506ed918723",
    previewStatus: "gallery",
    previewImages: [
      {
        src: sniffFetchCover,
        alt: "Sniff & Fetch purple dog-and-radar project cover",
        caption: "Public project cover from Shelvi's portfolio.",
      },
      {
        src: sniffFetchLive,
        alt: "Sniff & Fetch remote-job radar dashboard showing filters and scan totals",
        caption:
          "The live dashboard turns thousands of listings into an operating queue.",
      },
    ],
    livePreviewUrl: "https://shelmecha.github.io/job-search-dashboard/",
  },
  {
    id: "hubspot-cadence",
    name: "HubSpot Operations Cadence Tracker",
    category: "Software",
    summary: "Chrome extension that identifies customers who need contact.",
    details:
      "Adds an operations-focused cadence view so teams can see follow-up needs without manually checking every record.",
    tools: ["Chrome Extension", "HubSpot", "Operations"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/Chrome-Extension-Hubspot-Operations-Cadence-Tracker-3a1c25fde13e8027a4d5c5c9063ff58e",
    previewStatus: "case-study",
    previewImages: [],
  },
  {
    id: "retro-inbox-zero",
    name: "Retro Inbox Zero",
    category: "Software",
    summary: "A calmer, focused way to process Gmail.",
    details:
      "A retro-styled email workflow that reduces visual noise and supports deliberate inbox triage.",
    tools: ["Gmail", "Product Design", "Automation"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/Retro-Inbox-Zero-A-Calmer-Way-to-Process-Gmail-3a4c25fde13e80a6b3f2e4c945d7bfa9",
    previewStatus: "gallery",
    previewImages: [
      {
        src: retroInboxOne,
        alt: "Retro Inbox Zero assistant loading email into a focused review queue",
        caption: "The assistant prepares a small, deliberate inbox batch.",
      },
      {
        src: retroInboxTwo,
        alt: "Retro Inbox Zero conversation view with email actions",
        caption: "A compact reader keeps triage actions close to the message.",
      },
    ],
  },
  {
    id: "united-fitness",
    name: "United Fitness",
    category: "Web Development",
    summary: "Branded coaching website with an intake workflow.",
    details:
      "A conversion-focused web experience connecting brand, coaching information, and structured lead intake.",
    tools: ["Next.js", "Web Design", "Intake Workflow"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/United-Fitness-c3ac25fde13e823a887301c311d8bec0",
    previewStatus: "gallery",
    previewImages: [
      {
        src: unitedFitnessCover,
        alt: "United Fitness brand cover with two athletes in a gym",
        caption: "A bold, editorial visual system for the coaching brand.",
      },
      {
        src: unitedFitnessIntake,
        alt: "United Fitness coaching intake form with goals and availability fields",
        caption:
          "The intake flow turns interest into a structured coaching handoff.",
      },
    ],
  },
  {
    id: "service-pipeline",
    name: "HubSpot Service Pipeline Redesign",
    category: "HubSpot",
    summary: "Standardized service workflow and CRM data architecture.",
    details:
      "Redesigned pipeline stages, ownership, and service data so teams could follow a consistent operating model.",
    tools: ["HubSpot", "Data Architecture", "Governance"],
    metric: "35% less manual follow-up · 22% faster turnaround",
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/HubSpot-Service-Pipeline-Redesign-CRM-Data-Architecture-3a1c25fde13e80e69799f5954afc533b",
    previewStatus: "case-study",
    previewImages: [],
  },
  {
    id: "customer-portal",
    name: "HubSpot Customer Portal",
    category: "HubSpot",
    summary: "Post-sale operations and customer self-service concept.",
    details:
      "Connects service intake, order tracking, and handoffs in a customer-facing HubSpot experience.",
    tools: ["HubSpot", "Portal", "Post-sale Ops"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/HubSpot-Customer-Portal-for-Post-Sale-Operations-3a5c25fde13e80708e80fd33cf843f3a",
    previewStatus: "case-study",
    previewImages: [],
  },
  {
    id: "crm-governance",
    name: "CRM Cleanup & Data Governance",
    category: "HubSpot",
    summary: "Property standardization and reliable operational reporting.",
    details:
      "Established consistent properties, ownership rules, automation inputs, and MTTR-ready reporting foundations.",
    tools: ["HubSpot", "Data Quality", "Reporting"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/HubSpot-CRM-Cleanup-Property-Standardization-Data-Governance-3a5c25fde13e80ad98e0fe781826a5a6",
    previewStatus: "case-study",
    previewImages: [],
  },
  {
    id: "service-routing",
    name: "Automated Service Intake & Routing",
    category: "HubSpot",
    summary: "Automated intake, assignment, and service notifications.",
    details:
      "Reduces manual coordination by translating intake signals into consistent routing and team notifications.",
    tools: ["HubSpot", "Automation", "Service Ops"],
    status: "Published",
    notionUrl:
      "https://shelvialferez.notion.site/Automated-Service-Intake-Routing-System-3a5c25fde13e8062bfcfff06006372ed",
    previewStatus: "case-study",
    previewImages: [],
  },
  {
    id: "shelbot",
    name: "Shelbot",
    category: "Upcoming",
    summary: "Robot executive assistant for operational work.",
    details:
      "An AI-enabled assistant concept designed to connect requests, decisions, and follow-through.",
    tools: ["AI Agent", "Automation", "Operations"],
    status: "In progress",
    notionUrl:
      "https://shelvialferez.notion.site/Shelbot-3a1c25fde13e8085b645f77539708b74",
    previewStatus: "concept",
    previewImages: [],
  },
  {
    id: "n8n-workflows",
    name: "n8n Workflow Library",
    category: "Upcoming",
    summary: "Reusable automations for common operational handoffs.",
    details:
      "A growing collection of documented n8n workflows that turn recurring manual work into reusable systems.",
    tools: ["n8n", "Workflow Design", "Documentation"],
    status: "In progress",
    notionUrl:
      "https://shelvialferez.notion.site/n8n-workflows-3a6c25fde13e803e8f90c721b07930dd",
    previewStatus: "concept",
    previewImages: [],
  },
]

export const services: Service[] = [
  {
    id: "crm-cleanup",
    name: "CRM Cleanup & Setup",
    price: "$600",
    category: "Systems",
    description:
      "Restructure properties, pipelines, stages, ownership, and data hygiene.",
  },
  {
    id: "workflow-automation",
    name: "Workflow Automation",
    price: "$2,000",
    category: "Automation",
    description:
      "Build triggers, conditions, and cross-system handoffs in Make, n8n, or HubSpot.",
  },
  {
    id: "ops-reporting",
    name: "Ops Dashboard & Reporting",
    price: "$500",
    category: "Reporting",
    description:
      "Create live dashboards with clear, dependable metric definitions.",
  },
  {
    id: "sop-playbook",
    name: "SOP & Playbook Build",
    price: "$400",
    category: "Documentation",
    description:
      "Turn tribal knowledge into owned processes with escalation logic.",
  },
  {
    id: "system-audit",
    name: "System Audit",
    price: "$500",
    category: "Advisory",
    description:
      "Diagnose data flow, ownership gaps, and manual bottlenecks with a fix roadmap.",
  },
  {
    id: "automation-retainer",
    name: "Automation Retainer",
    price: "$1,500",
    category: "Retainer",
    description:
      "Ongoing automation building, monitoring, maintenance, and iteration.",
  },
]

export const games: GameDefinition[] = [
  {
    id: "retro-chess",
    name: "Retro Chess",
    tagline: "A compact chess board with a local browser engine.",
    controls: "Mouse or touch · Esc closes the game window",
    path: "games/retro-chess/index.html",
    palette: "blue",
    licenseNote: "Browser engine distributed with its included GPLv3 notice.",
  },
  {
    id: "retro-snake",
    name: "Retro Snake",
    tagline: "Old-school grid chasing with local high scores.",
    controls: "Arrow keys · P pauses · Touch controls included",
    path: "games/retro-snake/index.html",
    palette: "green",
  },
  {
    id: "space-impact",
    name: "Space Impact",
    tagline: "A tiny pixel shooter with ships, upgrades, and bosses.",
    controls: "Arrow keys · Space fires · X uses EMP · Esc pauses",
    path: "games/space-impact/index.html",
    palette: "amber",
  },
]
