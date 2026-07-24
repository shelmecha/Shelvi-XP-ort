from pathlib import Path
import sys

from PIL import Image


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: build-local-assets.py <xp-pack-root> <output-root>")

    pack_root = Path(sys.argv[1])
    output_root = Path(sys.argv[2])
    xp_root = pack_root / "Windows XP High Resolution Icon Pack" / "Windows XP Icons"
    longhorn_root = pack_root / "Windows XP High Resolution Icon Pack" / "Longhorn Icons"
    output_root.mkdir(parents=True, exist_ok=True)

    icon_sources = {
        "computer": (xp_root, "My Computer.png"),
        "about": (xp_root, "Internet Explorer 6.png"),
        "projects": (xp_root, "My Documents.png"),
        "skills": (xp_root, "System Properties.png"),
        "services": (xp_root, "Control Panel.png"),
        "games": (longhorn_root, "My Games.png"),
        "contact": (xp_root, "Outlook Express.png"),
        "recycle": (xp_root, "Recycle Bin (empty).png"),
        "preview": (xp_root, "Windows Picture and Fax Viewer.png"),
        "folder": (xp_root, "Folder Closed.png"),
        "document": (xp_root, "Generic Document.png"),
        "volume": (xp_root, "Volume.png"),
        "network": (xp_root, "Network Connection.png"),
    }

    for slug, (root, filename) in icon_sources.items():
        matches = list(root.rglob(filename))
        if not matches:
            raise FileNotFoundError(f"Missing icon: {root} / {filename}")
        with Image.open(matches[0]).convert("RGBA") as source:
            for size in (16, 32, 48):
                resized = source.resize((size, size), Image.Resampling.LANCZOS)
                resized.save(output_root / f"{slug}-{size}.png", optimize=True)

    print(f"Wrote {len(icon_sources) * 3} icon variants to {output_root}")


if __name__ == "__main__":
    main()
