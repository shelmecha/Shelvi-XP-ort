import { chromium } from "@playwright/test"
import { mkdir } from "node:fs/promises"
import path from "node:path"

const outputRoot = process.argv[2]
if (!outputRoot) throw new Error("Provide an output directory")
await mkdir(outputRoot, { recursive: true })

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({
  viewport: { width: 1500, height: 900 },
  deviceScaleFactor: 1,
})

async function settlePage(page) {
  await page.waitForLoadState("domcontentloaded")
  await page.waitForTimeout(1600)
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 120))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(900)
}

async function captureLargeImages({ url, prefix, count, minWidth = 300 }) {
  const page = await context.newPage()
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 })
  await settlePage(page)

  const images = page.locator("img")
  const candidates = []
  for (let index = 0; index < (await images.count()); index += 1) {
    const image = images.nth(index)
    const meta = await image.evaluate((node) => ({
      width: node.naturalWidth,
      height: node.naturalHeight,
      alt: node.alt,
      src: node.currentSrc,
    }))
    if (meta.width >= minWidth && meta.height >= 180) {
      candidates.push({ index, ...meta })
    }
  }

  console.log(prefix, candidates)
  for (const [captureIndex, candidate] of candidates
    .slice(0, count)
    .entries()) {
    const image = images.nth(candidate.index)
    await image.screenshot({
      path: path.join(outputRoot, `${prefix}-${captureIndex + 1}.png`),
      animations: "disabled",
      timeout: 30_000,
    })
  }
  await page.close()
}

async function captureLiveDashboard() {
  const page = await context.newPage()
  await page.goto("https://shelmecha.github.io/job-search-dashboard/", {
    waitUntil: "networkidle",
    timeout: 60_000,
  })
  await page.screenshot({
    path: path.join(outputRoot, "sniff-fetch-live.png"),
    fullPage: false,
    animations: "disabled",
  })
  await page.close()
}

try {
  await captureLargeImages({
    url: "https://shelvialferez.notion.site/Sniff-Fetch-3a1c25fde13e80adb1b0e506ed918723",
    prefix: "sniff-fetch",
    count: 1,
  })
  await captureLiveDashboard()
  await captureLargeImages({
    url: "https://shelvialferez.notion.site/Retro-Inbox-Zero-A-Calmer-Way-to-Process-Gmail-3a4c25fde13e80a6b3f2e4c945d7bfa9",
    prefix: "retro-inbox-zero",
    count: 2,
  })
  await captureLargeImages({
    url: "https://shelvialferez.notion.site/United-Fitness-c3ac25fde13e823a887301c311d8bec0",
    prefix: "united-fitness",
    count: 2,
  })
} finally {
  await browser.close()
}
