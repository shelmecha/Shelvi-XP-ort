import { describe, expect, it } from "vitest"
import {
  clampBounds,
  createInitialWindowManagerState,
  TASKBAR_HEIGHT,
  windowManagerReducer,
} from "./windowState"

describe("window manager", () => {
  it("opens About by default and keeps the other applications closed", () => {
    const state = createInitialWindowManagerState()
    expect(state.windows.about.open).toBe(true)
    expect(state.windows.projects.open).toBe(false)
  })

  it("opens, focuses, minimizes, restores, maximizes, and closes a window", () => {
    let state = createInitialWindowManagerState()
    state = windowManagerReducer(state, { type: "open", id: "projects" })
    expect(state.windows.projects.open).toBe(true)
    expect(state.windows.projects.minimized).toBe(false)
    expect(state.windows.projects.zIndex).toBe(state.topZIndex)

    state = windowManagerReducer(state, { type: "minimize", id: "projects" })
    expect(state.windows.projects.minimized).toBe(true)

    state = windowManagerReducer(state, { type: "open", id: "projects" })
    expect(state.windows.projects.minimized).toBe(false)

    state = windowManagerReducer(state, {
      type: "toggle-maximize",
      id: "projects",
    })
    expect(state.windows.projects.maximized).toBe(true)

    state = windowManagerReducer(state, { type: "close", id: "projects" })
    expect(state.windows.projects.open).toBe(false)
    expect(state.windows.projects.maximized).toBe(false)
  })

  it("clamps windows inside the desktop and above the taskbar", () => {
    const bounds = clampBounds(
      "about",
      { x: 2_000, y: 2_000, width: 1_600, height: 1_200 },
      { width: 1_280, height: 720 },
    )
    expect(bounds.width).toBe(1_280)
    expect(bounds.height).toBe(720 - TASKBAR_HEIGHT)
    expect(bounds.x).toBeLessThanOrEqual(1_140)
    expect(bounds.y).toBeLessThanOrEqual(720 - TASKBAR_HEIGHT - 32)
  })

  it("enforces application minimum sizes while resizing", () => {
    const bounds = clampBounds(
      "contact",
      { x: 10, y: 10, width: 100, height: 100 },
      { width: 1_280, height: 720 },
    )
    expect(bounds.width).toBe(410)
    expect(bounds.height).toBe(300)
  })
})
