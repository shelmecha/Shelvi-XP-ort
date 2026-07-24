import { describe, expect, it } from "vitest"
import {
  capabilities,
  games,
  projects,
  services,
  softwareSkills,
} from "./portfolio"

describe("portfolio content", () => {
  it("contains the complete professional content set", () => {
    expect(projects).toHaveLength(10)
    expect(services).toHaveLength(6)
    expect(softwareSkills).toHaveLength(12)
    expect(capabilities).toHaveLength(6)
  })

  it("contains each approved project category", () => {
    expect(new Set(projects.map((project) => project.category))).toEqual(
      new Set(["Software", "Web Development", "HubSpot", "Upcoming"]),
    )
  })

  it("uses safe public Notion links and no placeholder identity", () => {
    for (const project of projects) {
      expect(project.notionUrl).toMatch(
        /^https:\/\/shelvialferez\.notion\.site\//,
      )
      expect(`${project.name} ${project.summary}`).not.toMatch(/Jane Doe/i)
      expect(["gallery", "case-study", "concept"]).toContain(
        project.previewStatus,
      )
      for (const media of project.previewImages) {
        expect(media.src).toMatch(/\.webp$/)
        expect(media.alt.trim().length).toBeGreaterThan(12)
      }
    }
  })

  it("allowlists only the verified Sniff & Fetch live preview", () => {
    const liveProjects = projects.filter((project) => project.livePreviewUrl)
    expect(liveProjects).toHaveLength(1)
    expect(liveProjects[0]).toMatchObject({
      id: "sniff-fetch",
      livePreviewUrl: "https://shelmecha.github.io/job-search-dashboard/",
    })
  })

  it("ships exactly the three approved browser games", () => {
    expect(games.map((game) => game.id)).toEqual([
      "retro-chess",
      "retro-snake",
      "space-impact",
    ])
    expect(games.every((game) => game.path.endsWith("index.html"))).toBe(true)
  })
})
