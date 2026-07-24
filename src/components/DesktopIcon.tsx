import { PixelIcon } from "./PixelIcon"
import type { AppDefinition } from "../types"

interface DesktopIconProps {
  definition: AppDefinition
  selected: boolean
  mobile: boolean
  onSelect: () => void
  onOpen: () => void
}

export function DesktopIcon({
  definition,
  selected,
  mobile,
  onSelect,
  onOpen,
}: DesktopIconProps) {
  return (
    <button
      className={`desktop-icon ${selected ? "is-selected" : ""}`}
      type="button"
      data-app-id={definition.id}
      aria-label={`Open ${definition.desktopLabel}`}
      onClick={(event) => {
        event.stopPropagation()
        if (mobile) onOpen()
        else onSelect()
      }}
      onDoubleClick={(event) => {
        event.stopPropagation()
        onOpen()
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") onOpen()
      }}
    >
      <PixelIcon name={definition.icon} size={32} />
      <span>{definition.desktopLabel}</span>
    </button>
  )
}
