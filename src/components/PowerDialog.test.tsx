import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { PowerDialog } from "./PowerDialog"

function props() {
  return {
    onCancel: vi.fn(),
    onLogOff: vi.fn(),
    onSwitchUser: vi.fn(),
    onRestart: vi.fn(),
    onShutDown: vi.fn(),
  }
}

describe("PowerDialog", () => {
  it("requires confirmation before turning off the portfolio", () => {
    const handlers = props()
    render(<PowerDialog mode="shutdown" {...handlers} />)
    expect(
      screen.getByRole("dialog", { name: "Turn off computer" }),
    ).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Turn Off" }))
    expect(handlers.onShutDown).toHaveBeenCalledOnce()
  })

  it("dismisses the log-off dialog with Escape", () => {
    const handlers = props()
    render(<PowerDialog mode="logoff" {...handlers} />)
    fireEvent.keyDown(window, { key: "Escape" })
    expect(handlers.onCancel).toHaveBeenCalledOnce()
  })
})
