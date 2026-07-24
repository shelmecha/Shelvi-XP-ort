import { useCallback, useEffect, useRef } from "react"

export type SystemSound =
  | "startup"
  | "logon"
  | "logoff"
  | "shutdown"
  | "menu"
  | "minimize"
  | "restore"
  | "notify"
  | "recycle"

const base = import.meta.env.BASE_URL

export const systemSoundPaths: Record<SystemSound, string> = {
  startup: `${base}assets/sounds/startup.mp3`,
  logon: `${base}assets/sounds/logon.mp3`,
  logoff: `${base}assets/sounds/logoff.mp3`,
  shutdown: `${base}assets/sounds/shutdown.mp3`,
  menu: `${base}assets/sounds/menu-command.mp3`,
  minimize: `${base}assets/sounds/minimize.mp3`,
  restore: `${base}assets/sounds/restore.mp3`,
  notify: `${base}assets/sounds/notify.mp3`,
  recycle: `${base}assets/sounds/recycle.mp3`,
}

interface PlaySoundOptions {
  force?: boolean
  volume?: number
}

export function useSystemSounds(enabled: boolean) {
  const players = useRef<Partial<Record<SystemSound, HTMLAudioElement>>>({})

  const play = useCallback(
    (sound: SystemSound, options: PlaySoundOptions = {}) => {
      if (!enabled && !options.force) return null
      const player = players.current[sound] ?? new Audio(systemSoundPaths[sound])
      players.current[sound] = player
      player.preload = "auto"
      player.volume = options.volume ?? 0.58
      player.currentTime = 0
      void player.play().catch(() => undefined)
      return player
    },
    [enabled],
  )

  useEffect(
    () => () => {
      Object.values(players.current).forEach((player) => player?.pause())
    },
    [],
  )

  return play
}
