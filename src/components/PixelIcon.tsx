import type { IconName } from "../types"

interface PixelIconProps {
  name: IconName
  size?: number
  className?: string
}

const xpAssetIcons: Partial<Record<IconName, string>> = {
  about: "about",
  computer: "computer",
  contact: "contact",
  document: "document",
  folder: "folder",
  games: "games",
  network: "network",
  preview: "preview",
  projects: "projects",
  recycle: "recycle",
  services: "services",
  skills: "skills",
  volume: "volume",
}

export function PixelIcon({ name, size = 40, className }: PixelIconProps) {
  const xpAsset = xpAssetIcons[name]
  if (xpAsset) {
    const assetSize = size <= 16 ? 16 : size <= 32 ? 32 : 48
    return (
      <img
        className={`pixel-icon xp-icon-asset ${className ?? ""}`}
        src={`${import.meta.env.BASE_URL}assets/xp-icons/${xpAsset}-${assetSize}.png`}
        width={size}
        height={size}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
    )
  }

  const common = {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    className: `pixel-icon ${className ?? ""}`,
    "aria-hidden": true,
    focusable: false,
  } as const

  if (name === "start") {
    return (
      <svg {...common}>
        <path fill="#f25022" d="M5 7h17v16H5z" />
        <path fill="#7fba00" d="M25 5h18v18H25z" />
        <path fill="#00a4ef" d="M5 26h17v16H5z" />
        <path fill="#ffb900" d="M25 26h18v17H25z" />
        <path fill="#fff" opacity=".22" d="M7 9h13v3H7zm20-2h14v3H27z" />
      </svg>
    )
  }

  if (name === "about") {
    return (
      <svg {...common}>
        <path fill="#174b95" d="M4 6h40v31H4z" />
        <path fill="#77b8ef" d="M7 9h34v24H7z" />
        <path fill="#e8f5ff" d="M9 11h30v20H9z" />
        <circle cx="24" cy="18" r="5" fill="#f0a064" />
        <path fill="#253c71" d="M15 30c1-6 4-8 9-8s8 2 9 8z" />
        <path fill="#b8c5d2" d="M19 37h10l2 5H17z" />
        <path fill="#6f7f91" d="M13 42h22v3H13z" />
      </svg>
    )
  }

  if (name === "projects" || name === "folder" || name === "games") {
    if (name === "games") {
      return (
        <svg {...common}>
          <path fill="#5a2c91" d="M7 16h34l5 18-6 7-9-9H17l-9 9-6-7z" />
          <path fill="#9f75d2" d="M9 19h30l3 13-3 3-6-7H15l-6 7-3-3z" />
          <path
            fill="#fff"
            d="M14 22h4v4h4v4h-4v4h-4v-4h-4v-4h4zm20 2h4v4h-4zm-5 5h4v4h-4z"
          />
        </svg>
      )
    }
    return (
      <svg {...common}>
        <path fill="#b27507" d="M3 13h18l4 5h20v25H3z" />
        <path fill="#ffd45a" d="M5 16h15l4 5h19v19H5z" />
        <path fill="#ffe58e" d="M6 20h36v6H6z" />
      </svg>
    )
  }

  if (name === "skills" || name === "services") {
    return (
      <svg {...common}>
        <path
          fill={name === "skills" ? "#2467a8" : "#747f8c"}
          d="M7 4h34v40H7z"
        />
        <path fill="#e8edf1" d="M10 8h28v32H10z" />
        <path fill="#4285c5" d="M13 11h22v7H13z" />
        <circle cx="17" cy="25" r="4" fill="#f6b73c" />
        <path fill="#6e7780" d="M23 22h11v3H23zm0 6h11v3H23zm-10 7h21v2H13z" />
        <path fill="#2e9b54" d="M14 24h6v2h-6z" />
      </svg>
    )
  }

  if (name === "contact") {
    return (
      <svg {...common}>
        <path fill="#785497" d="M3 10h42v30H3z" />
        <path fill="#f6f0fb" d="M6 13h36v24H6z" />
        <path fill="#d6bfe6" d="m6 13 18 14 18-14v6L24 33 6 19z" />
        <path fill="#fff" d="m8 14 16 11 16-11z" />
      </svg>
    )
  }

  if (name === "computer") {
    return (
      <svg {...common}>
        <path fill="#365b87" d="M3 4h42v31H3z" />
        <path fill="#b7d7ec" d="M7 8h34v22H7z" />
        <path fill="#6db7e8" d="M9 10h30v18H9z" />
        <path fill="#70c94a" d="M9 23c9-7 18-6 30-2v7H9z" />
        <path fill="#c7d0d8" d="M18 35h12l3 7H15z" />
        <path fill="#6c7885" d="M10 42h28v3H10z" />
      </svg>
    )
  }

  if (name === "recycle") {
    return (
      <svg {...common}>
        <path fill="#d7eaf2" d="M10 11h28l-2 33H12z" />
        <path fill="#7da5b5" d="M8 8h32v5H8zm8-5h16v5H16z" />
        <path
          fill="#5db36a"
          d="M18 18h12l4 8-4 8H18l-4-8zm2 4-3 5 3 4h8l3-5-3-4z"
        />
        <path fill="#a9cad6" d="M13 14h3v27h-3zm19 0h3v27h-3z" />
      </svg>
    )
  }

  if (name === "retro-chess") {
    return (
      <svg {...common}>
        <path fill="#efe9d2" d="M4 4h40v40H4z" />
        <path
          fill="#6e7a91"
          d="M4 4h10v10H4zm20 0h10v10H24zm10 10h10v10H34zM14 14h10v10H14zM4 24h10v10H4zm20 0h10v10H24zm10 10h10v10H34zM14 34h10v10H14z"
        />
        <path
          fill="#18233f"
          d="M23 9c8 2 12 8 10 15l-4-3-6 6 7 8H14l4-11-3-5 2-8z"
        />
        <path fill="#fff" d="M22 13h3v3h-3z" />
      </svg>
    )
  }

  if (name === "retro-snake") {
    return (
      <svg {...common}>
        <path fill="#355a18" d="M4 4h40v40H4z" />
        <path fill="#a6c83c" d="M7 7h34v34H7z" />
        <path
          fill="#29410d"
          d="M10 29h6v6h-6zm6-6h6v6h-6zm6-6h6v6h-6zm6 0h6v6h-6zm6 6h6v6h-6z"
        />
        <path fill="#f0f8a5" d="M36 24h2v2h-2z" />
        <path fill="#6b210d" d="M10 10h6v6h-6z" />
      </svg>
    )
  }

  if (name === "space-impact") {
    return (
      <svg {...common}>
        <path fill="#111e3a" d="M3 3h42v42H3z" />
        <path
          fill="#fff"
          d="M8 10h2v2H8zm26-3h2v2h-2zm5 19h2v2h-2zM12 36h2v2h-2z"
        />
        <path fill="#82d6ef" d="m8 24 22-12-6 10 12 2-12 2 6 10z" />
        <path fill="#fff" d="m13 24 10-5-3 5 3 5z" />
        <path fill="#f39b2f" d="M7 21H3v6h4z" />
      </svg>
    )
  }

  if (name === "document" || name === "external") {
    return (
      <svg {...common}>
        <path fill="#c4c7de" d="M9 4h21l9 9v31H9z" />
        <path fill="#fff" d="M12 7h16v9h8v25H12z" />
        <path fill="#5d6db4" d="M16 22h16v3H16zm0 7h16v3H16zm0 7h11v3H16z" />
        {name === "external" && (
          <path fill="#1b62bd" d="M27 5h16v16h-5V13L27 24l-4-4 11-10h-7z" />
        )}
      </svg>
    )
  }

  if (name === "volume") {
    return (
      <svg {...common}>
        <path fill="#e6f4ff" d="M5 19h9l10-9v28L14 29H5z" />
        <path
          fill="none"
          stroke="#e6f4ff"
          strokeWidth="4"
          d="M30 17c5 5 5 9 0 14m5-19c9 8 9 16 0 24"
        />
      </svg>
    )
  }

  if (name === "network") {
    return (
      <svg {...common}>
        <circle cx="24" cy="24" r="18" fill="#bfe9ff" />
        <path
          fill="none"
          stroke="#1d77bd"
          strokeWidth="3"
          d="M6 24h36M24 6c9 9 9 27 0 36M24 6c-9 9-9 27 0 36M10 14h28M10 34h28"
        />
      </svg>
    )
  }

  return null
}
