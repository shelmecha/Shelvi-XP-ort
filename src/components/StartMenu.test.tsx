import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { StartMenu } from "./StartMenu"

describe("StartMenu", () => {
  it("exposes the portfolio launchers as semantic menu items", () => {
    render(
      <StartMenu
        onOpenApp={vi.fn()}
        onClose={vi.fn()}
        onLogOff={vi.fn()}
        onTurnOff={vi.fn()}
      />,
    )
    expect(screen.getByRole("menu", { name: "Start menu" })).toBeInTheDocument()
    expect(screen.getAllByRole("menuitem").length).toBeGreaterThanOrEqual(6)
    expect(screen.getByText("Shelvi Alferez")).toBeInTheDocument()
  })

  it("opens the chosen application and closes the menu", () => {
    const onOpenApp = vi.fn()
    const onClose = vi.fn()
    render(
      <StartMenu
        onOpenApp={onOpenApp}
        onClose={onClose}
        onLogOff={vi.fn()}
        onTurnOff={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByRole("menuitem", { name: /About Shelvi/i }))
    expect(onOpenApp).toHaveBeenCalledWith("about")
    expect(onClose).toHaveBeenCalledOnce()
  })

  it("opens All Programs and launches the compact program shortcuts", () => {
    const onOpenApp = vi.fn()
    render(
      <StartMenu
        onOpenApp={onOpenApp}
        onClose={vi.fn()}
        onLogOff={vi.fn()}
        onTurnOff={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole("menuitem", { name: "All Programs" }))
    const programs = screen.getByRole("menu", { name: "All Programs" })
    expect(programs).toBeVisible()
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Retro Snake" }),
    )
    expect(onOpenApp).toHaveBeenCalledWith("retro-snake")
  })
})
