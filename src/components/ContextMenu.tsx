import { useEffect, useRef } from "react"

interface MenuAction {
  label: string
  action?: () => void
  disabled?: boolean
  bold?: boolean
}

interface MenuSeparator {
  separator: true
}

export type MenuItem = MenuAction | MenuSeparator

function isSeparator(item: MenuItem): item is MenuSeparator {
  return "separator" in item && item.separator === true
}

interface ContextMenuProps {
  x: number
  y: number
  items: MenuItem[]
  onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = menuRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    if (rect.right > vw) el.style.left = `${Math.max(0, vw - rect.width)}px`
    if (rect.bottom > vh) el.style.top = `${Math.max(0, vh - rect.height)}px`
  }, [x, y])

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose()
      }
    }
    const closeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("pointerdown", close, true)
    window.addEventListener("keydown", closeKey)
    return () => {
      window.removeEventListener("pointerdown", close, true)
      window.removeEventListener("keydown", closeKey)
    }
  }, [onClose])

  return (
    <div
      ref={menuRef}
      className="xp-context-menu"
      role="menu"
      style={{ left: x, top: y }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item, i) => {
        if (isSeparator(item)) {
          return <div key={i} className="xp-context-separator" role="separator" />
        }
        return (
          <button
            key={i}
            type="button"
            role="menuitem"
            className={item.bold ? "is-bold" : ""}
            disabled={item.disabled}
            onClick={() => {
              item.action?.()
              onClose()
            }}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
