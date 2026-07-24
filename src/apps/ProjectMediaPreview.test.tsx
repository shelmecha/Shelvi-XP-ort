import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { projects } from "../data/portfolio"
import { ProjectMediaPreview } from "./ProjectMediaPreview"

describe("ProjectMediaPreview", () => {
  it("navigates project images and announces the current count", () => {
    const project = projects.find((item) => item.id === "sniff-fetch")!
    render(<ProjectMediaPreview project={project} />)

    expect(screen.getByText("1 / 2")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Next preview image" }))
    expect(screen.getByText("2 / 2")).toBeInTheDocument()
    expect(screen.getByRole("img")).toHaveAttribute(
      "alt",
      expect.stringMatching(/dashboard/i),
    )
  })

  it("labels sanitized and concept fallbacks honestly", () => {
    const caseStudy = projects.find((item) => item.id === "service-pipeline")!
    const { rerender } = render(<ProjectMediaPreview project={caseStudy} />)
    expect(screen.getByText(/Sanitized case-study diagram/)).toBeInTheDocument()

    const concept = projects.find((item) => item.id === "shelbot")!
    rerender(<ProjectMediaPreview project={concept} />)
    expect(screen.getByText(/Concept cover/)).toBeInTheDocument()
    expect(screen.getByText("WORK IN PROGRESS")).toBeInTheDocument()
  })
})
