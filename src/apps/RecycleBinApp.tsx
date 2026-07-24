import { PixelIcon } from "../components/PixelIcon"

export function RecycleBinApp() {
  return (
    <div className="recycle-app">
      <PixelIcon name="recycle" size={86} />
      <h1>Recycle Bin is empty.</h1>
      <p>Messy processes were removed successfully.</p>
      <div className="recycle-easter-egg">
        0 spreadsheets held together by memory
      </div>
    </div>
  )
}
