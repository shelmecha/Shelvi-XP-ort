import { useCallback, useEffect, useRef, useState } from "react"
import { AppContent } from "./apps/AppContent"
import { type SystemSound, useSystemSounds } from "./audio/systemSounds"
import { ContextMenu, type MenuItem } from "./components/ContextMenu"
import { DesktopIcon } from "./components/DesktopIcon"
import { PowerDialog, type PowerDialogMode } from "./components/PowerDialog"
import { StartMenu } from "./components/StartMenu"
import { Taskbar } from "./components/Taskbar"
import { WelcomeScreen, type WelcomeMode } from "./components/WelcomeScreen"
import { XPWindow } from "./components/XPWindow"
import { appDefinitions, desktopAppIds, projects } from "./data/portfolio"
import { useMediaQuery } from "./hooks/useMediaQuery"
import { useWindowManager } from "./hooks/useWindowManager"
import type { PortfolioAppId } from "./types"

type OverlayMode = WelcomeMode | null

interface SelectionBox {
  left: number
  top: number
  width: number
  height: number
}

interface ContextMenuState {
  x: number
  y: number
  items: MenuItem[]
}

const BOOT_SESSION_KEY = "shelvi-xp-boot-v2"
/** How long the BIOS POST report stays on screen before the splash. */
const POST_DURATION_MS = 2_450

function initialOverlayMode(): OverlayMode {
  if (window.sessionStorage.getItem(BOOT_SESSION_KEY) === "complete")
    return null
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return "login"
  return "post"
}

export default function App() {
  const mobile = useMediaQuery("(max-width: 640px), (max-height: 520px)")
  const {
    windows,
    activeId,
    openApp: openWindow,
    closeApp,
    minimizeApp,
    focusApp,
    toggleMaximize,
    moveApp,
    resizeApp,
    toggleTaskbarApp,
  } = useWindowManager()
  const [selectedIcons, setSelectedIcons] = useState<PortfolioAppId[]>([])
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null)
  const [startOpen, setStartOpen] = useState(false)
  const [powerDialog, setPowerDialog] = useState<PowerDialogMode | null>(null)
  // Auto-boot implies sound: keeping this out of an effect keeps `runTransition`
  // stable, so the boot effect below is not re-run mid-transition.
  const [soundEnabled, setSoundEnabled] = useState(
    () => initialOverlayMode() === "post",
  )
  const playSystemSound = useSystemSounds(soundEnabled)
  const [previewProjectId, setPreviewProjectId] = useState(projects[0].id)
  const [overlayMode, setOverlayMode] = useState<OverlayMode>(initialOverlayMode)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const transitionCleanupRef = useRef<(() => void) | null>(null)

  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  const finishLogin = useCallback(() => {
    window.sessionStorage.setItem(BOOT_SESSION_KEY, "complete")
    setOverlayMode(null)
  }, [])

  useEffect(() => {
    return () => transitionCleanupRef.current?.()
  }, [])

  const keyboardRef = useRef<(event: KeyboardEvent) => void>(() => {})
  keyboardRef.current = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      if (contextMenu) { closeContextMenu(); return }
      if (powerDialog) { setPowerDialog(null); return }
      if (startOpen) { setStartOpen(false); return }
      if (activeId && windows[activeId]?.open) {
        closeApp(activeId)
        playSystemSound("menu")
      }
      return
    }
    if (event.altKey && event.key === "F4") {
      event.preventDefault()
      if (activeId && windows[activeId]?.open) {
        closeApp(activeId)
        playSystemSound("menu")
      }
    }
  }

  useEffect(() => {
    const handler = (event: KeyboardEvent) => keyboardRef.current(event)
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  const runTransition = useCallback(
    (
      sound: SystemSound | null,
      fallbackMs: number,
      complete: () => void,
      force = false,
    ) => {
      transitionCleanupRef.current?.()
      let finished = false
      const player = sound
        ? playSystemSound(sound, {
            force,
            volume: sound === "startup" || sound === "logon" ? 0.66 : 0.56,
          })
        : null
      let timer = 0

      const finish = () => {
        if (finished) return
        finished = true
        if (timer) window.clearTimeout(timer)
        player?.removeEventListener("ended", finish)
        transitionCleanupRef.current = null
        complete()
      }

      player?.addEventListener("ended", finish, { once: true })
      timer = window.setTimeout(finish, fallbackMs)
      transitionCleanupRef.current = () => {
        finished = true
        if (timer) window.clearTimeout(timer)
        player?.removeEventListener("ended", finish)
      }
    },
    [playSystemSound],
  )

  // Manual entry (after a restart). Only records intent — the boot effect below
  // owns the POST report, the startup sound, and the progress timing.
  const startPortfolio = useCallback((withSound: boolean) => {
    setSoundEnabled(withSound)
    setOverlayMode("post")
  }, [])

  const login = useCallback(() => {
    setOverlayMode("signing-in")
    runTransition(
      soundEnabled ? "logon" : null,
      soundEnabled ? 3_500 : 750,
      finishLogin,
    )
  }, [finishLogin, runTransition, soundEnabled])

  const logOff = useCallback(() => {
    setPowerDialog(null)
    setOverlayMode("logging-off")
    runTransition(
      soundEnabled ? "logoff" : null,
      soundEnabled ? 3_200 : 750,
      () => setOverlayMode("login"),
    )
  }, [runTransition, soundEnabled])

  const openApp = useCallback(
    (id: PortfolioAppId) => {
      openWindow(id)
      setSelectedIcons([id])
      setStartOpen(false)
      playSystemSound(
        id === "recycle" ? "recycle" : id === "contact" ? "notify" : "menu",
      )
    },
    [openWindow, playSystemSound],
  )

  const openProjectPreview = useCallback(
    (projectId: string) => {
      setPreviewProjectId(projectId)
      openApp("project-preview")
    },
    [openApp],
  )

  // Drive the automatic boot: POST report, then the branded splash. Idempotent
  // by design: the cleanup cancels the in-flight transition, so a StrictMode
  // remount or a reload mid-boot restarts the stage instead of leaving the
  // progress bar stuck forever.
  useEffect(() => {
    if (overlayMode === "post") {
      runTransition(null, POST_DURATION_MS, () => setOverlayMode("booting"))
    } else if (overlayMode === "booting") {
      runTransition(
        soundEnabled ? "startup" : null,
        soundEnabled ? 4_200 : 1_400,
        () => setOverlayMode("login"),
        soundEnabled,
      )
    } else {
      return
    }
    return () => {
      transitionCleanupRef.current?.()
      transitionCleanupRef.current = null
    }
  }, [overlayMode, runTransition, soundEnabled])

  return (
    <main
      id="desktop"
      className="desktop-shell"
      tabIndex={-1}
      onContextMenu={(event) => {
        if (overlayMode) return
        const target = event.target as HTMLElement
        if (target.closest(".xp-window, .taskbar, .start-menu, .start-menu-backdrop, .power-dialog-backdrop")) return
        event.preventDefault()
        const iconEl = target.closest<HTMLElement>(".desktop-icon")
        if (iconEl) {
          const appId = iconEl.dataset.appId as PortfolioAppId
          const def = appDefinitions[appId]
          setSelectedIcons([appId])
          setContextMenu({
            x: event.clientX,
            y: event.clientY,
            items: [
              { label: "Open", bold: true, action: () => openApp(appId) },
              { label: "Explore", action: () => openApp(appId) },
              { separator: true },
              { label: `Rename "${def.desktopLabel}"`, disabled: true },
              { label: "Create Shortcut", disabled: true },
              { label: "Delete", disabled: true },
              { separator: true },
              { label: "Properties", disabled: true },
            ],
          })
        } else {
          setContextMenu({
            x: event.clientX,
            y: event.clientY,
            items: [
              { label: "Arrange Icons by Name", disabled: true },
              { label: "Arrange Icons by Type", disabled: true },
              { separator: true },
              { label: "Refresh", action: () => window.location.reload() },
              { separator: true },
              { label: "Paste", disabled: true },
              { label: "Paste Shortcut", disabled: true },
              { separator: true },
              { label: "New", disabled: true },
              { separator: true },
              { label: "Properties", disabled: true },
            ],
          })
        }
      }}
      onPointerDown={(event) => {
        const interactive = (event.target as HTMLElement).closest(
          ".desktop-icon, .xp-window, .taskbar, .start-menu, .start-menu-backdrop, .power-dialog-backdrop, .startup-screen, .login-screen, .shutdown-screen",
        )
        if (interactive) return
        setSelectedIcons([])
        setStartOpen(false)
        closeContextMenu()

        if (mobile || event.button !== 0) return
        const startX = event.clientX
        const startY = event.clientY
        let moved = false

        const move = (pointerEvent: PointerEvent) => {
          const left = Math.min(startX, pointerEvent.clientX)
          const top = Math.min(startY, pointerEvent.clientY)
          const width = Math.abs(pointerEvent.clientX - startX)
          const height = Math.abs(pointerEvent.clientY - startY)
          if (width > 3 || height > 3) moved = true
          if (!moved) return

          setSelectionBox({ left, top, width, height })
          const right = left + width
          const bottom = top + height
          const selected = Array.from(
            document.querySelectorAll<HTMLElement>(".desktop-icon"),
          )
            .filter((icon) => {
              const bounds = icon.getBoundingClientRect()
              return !(
                bounds.right < left ||
                bounds.left > right ||
                bounds.bottom < top ||
                bounds.top > bottom
              )
            })
            .map((icon) => icon.dataset.appId as PortfolioAppId)
          setSelectedIcons(selected)
        }
        const stop = () => {
          setSelectionBox(null)
          window.removeEventListener("pointermove", move)
          window.removeEventListener("pointerup", stop)
          window.removeEventListener("pointercancel", stop)
        }
        window.addEventListener("pointermove", move)
        window.addEventListener("pointerup", stop, { once: true })
        window.addEventListener("pointercancel", stop, { once: true })
      }}
    >
      <div
        className="desktop-session"
        inert={overlayMode ? true : undefined}
        aria-hidden={overlayMode ? true : undefined}
      >
      <div className="wallpaper" aria-hidden="true" />

      <section className="desktop-icons" aria-label="Desktop shortcuts">
        {desktopAppIds.map((id) => {
          const definition = appDefinitions[id]
          return (
            <DesktopIcon
              key={id}
              definition={definition}
              selected={selectedIcons.includes(id)}
              mobile={mobile}
              onSelect={() => setSelectedIcons([id])}
              onOpen={() => openApp(id)}
            />
          )
        })}
      </section>

      {selectionBox && (
        <div
          className="desktop-selection-box"
          aria-hidden="true"
          style={selectionBox}
        />
      )}

      {Object.values(windows).map((windowState) => {
        const definition = appDefinitions[windowState.id]
        return (
          <XPWindow
            key={windowState.id}
            definition={definition}
            state={windowState}
            active={activeId === windowState.id}
            mobile={mobile}
            onClose={() => {
              closeApp(windowState.id)
              playSystemSound("menu")
            }}
            onMinimize={() => {
              minimizeApp(windowState.id)
              playSystemSound("minimize")
            }}
            onToggleMaximize={() => {
              toggleMaximize(windowState.id)
              playSystemSound("restore")
            }}
            onFocus={() => {
              focusApp(windowState.id)
              setStartOpen(false)
            }}
            onMove={(x, y) => moveApp(windowState.id, x, y)}
            onResize={(bounds) => resizeApp(windowState.id, bounds)}
          >
            <AppContent
              id={windowState.id}
              onOpenApp={openApp}
              onOpenProjectPreview={openProjectPreview}
              previewProjectId={previewProjectId}
              mobile={mobile}
            />
          </XPWindow>
        )
      })}

      {startOpen && (
        <>
          <button
            type="button"
            className="start-menu-backdrop"
            aria-label="Close Start menu"
            onClick={() => setStartOpen(false)}
          />
          <StartMenu
            onOpenApp={openApp}
            onClose={() => setStartOpen(false)}
            onLogOff={() => {
              setStartOpen(false)
              setPowerDialog("logoff")
            }}
            onTurnOff={() => {
              setStartOpen(false)
              setPowerDialog("shutdown")
            }}
          />
        </>
      )}

      <Taskbar
        windows={windows}
        activeId={activeId}
        startOpen={startOpen}
        soundEnabled={soundEnabled}
        onToggleStart={() => {
          setStartOpen((open) => !open)
          playSystemSound("menu")
        }}
        onToggleWindow={(id) => {
          const windowState = windows[id]
          playSystemSound(
            activeId === id && !windowState.minimized ? "minimize" : "restore",
          )
          toggleTaskbarApp(id)
        }}
        onToggleSound={() => {
          const nextEnabled = !soundEnabled
          if (nextEnabled) playSystemSound("notify", { force: true })
          else playSystemSound("menu")
          setSoundEnabled(nextEnabled)
        }}
        onOpenContact={() => openApp("contact")}
      />

      {powerDialog && (
        <PowerDialog
          mode={powerDialog}
          onCancel={() => setPowerDialog(null)}
          onLogOff={logOff}
          onSwitchUser={logOff}
          onRestart={() => {
            setPowerDialog(null)
            setOverlayMode("shutdown")
            runTransition(
              soundEnabled ? "shutdown" : null,
              soundEnabled ? 3_400 : 750,
              () => setOverlayMode("startup"),
            )
          }}
          onShutDown={() => {
            setPowerDialog(null)
            setOverlayMode("shutdown")
            playSystemSound("shutdown")
          }}
        />
      )}
      </div>

      {overlayMode && (
        <WelcomeScreen
          mode={overlayMode}
          soundEnabled={soundEnabled}
          onStart={startPortfolio}
          onLogin={login}
          onRestart={() => setOverlayMode("startup")}
        />
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={closeContextMenu}
        />
      )}
    </main>
  )
}
