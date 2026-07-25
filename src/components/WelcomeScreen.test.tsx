import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { WelcomeScreen } from "./WelcomeScreen"

const defaultProps = {
  soundEnabled: false,
  onStart: vi.fn(),
  onLogin: vi.fn(),
  onRestart: vi.fn(),
}

describe("WelcomeScreen", () => {
  it("offers an explicit sound-unlocking startup action", () => {
    const onStart = vi.fn()
    render(
      <WelcomeScreen mode="startup" {...defaultProps} onStart={onStart} />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Start with sound" }))
    expect(onStart).toHaveBeenCalledWith(true)
  })

  it("reports hardware on the power-on self test", () => {
    render(<WelcomeScreen mode="post" {...defaultProps} />)
    expect(screen.getByText(/Luna Core BIOS v2\.03/)).toBeVisible()
    expect(screen.getByText(/Press DEL to enter SETUP/)).toBeVisible()
  })

  it("uses Shelvi's profile as the login action", () => {
    const onLogin = vi.fn()
    render(
      <WelcomeScreen mode="login" {...defaultProps} onLogin={onLogin} />,
    )
    fireEvent.click(screen.getByRole("button", { name: /Shelvi Alferez/ }))
    expect(onLogin).toHaveBeenCalledOnce()
  })

  it("locks the profile while personal settings are loading", () => {
    render(
      <WelcomeScreen
        mode="signing-in"
        {...defaultProps}
        soundEnabled
      />,
    )
    expect(screen.getByRole("button", { name: /Shelvi Alferez/ })).toBeDisabled()
    expect(screen.getByText("Loading your personal settings...")).toBeVisible()
  })
})
