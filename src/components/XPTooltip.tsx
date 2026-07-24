import { type ReactNode, useRef, useState } from "react"

interface XPTooltipProps {
  text: string
  children: ReactNode
  delay?: number
}

export function XPTooltip({ text, children, delay = 600 }: XPTooltipProps) {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const timerRef = useRef(0)

  const show = (event: React.PointerEvent) => {
    const x = event.clientX
    const y = event.clientY
    timerRef.current = window.setTimeout(() => {
      setPosition({ x, y: y + 20 })
      setVisible(true)
    }, delay)
  }

  const hide = () => {
    window.clearTimeout(timerRef.current)
    setVisible(false)
  }

  return (
    <span
      className="xp-tooltip-anchor"
      onPointerEnter={show}
      onPointerLeave={hide}
      onPointerDown={hide}
    >
      {children}
      {visible && (
        <span
          className="xp-tooltip"
          role="tooltip"
          style={{ left: position.x, top: position.y }}
        >
          {text}
        </span>
      )}
    </span>
  )
}
