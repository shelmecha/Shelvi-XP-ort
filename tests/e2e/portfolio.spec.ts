import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }, testInfo) => {
  const showBoot = testInfo.title.includes("branded startup and login")
  await page.addInitScript(({ showBoot }) => {
    if (!showBoot)
      window.sessionStorage.setItem("shelvi-xp-boot-v2", "complete")
    window.sessionStorage.setItem("shelvi-xp-tray-notice", "seen")
  }, { showBoot })
  const previewShareUrl = process.env.PLAYWRIGHT_PREVIEW_SHARE_URL
  if (previewShareUrl) await page.goto(previewShareUrl)
  await page.goto("/")
})

test("runs the branded startup and login sequence with real sound assets", async ({
  page,
}) => {
  const soundRequests: string[] = []
  page.on("request", (request) => {
    if (request.url().includes("/assets/sounds/"))
      soundRequests.push(request.url())
  })

  const startup = page.getByRole("dialog", { name: "Shelvi portfolio XP" })
  await expect(startup).toBeVisible()
  await startup.getByRole("button", { name: "Start with sound" }).click()
  await expect(startup.getByText("Initializing portfolio services...")).toBeVisible()
  await expect
    .poll(() => soundRequests.some((url) => url.endsWith("/startup.mp3")))
    .toBe(true)

  const login = page.getByRole("dialog", { name: "Ready when you are" })
  await expect(login).toBeVisible({ timeout: 6_000 })
  await login.getByRole("button", { name: /Shelvi Alferez/ }).click()
  await expect(page.getByText("Loading your personal settings...")).toBeVisible()
  await expect
    .poll(() => soundRequests.some((url) => url.endsWith("/logon.mp3")))
    .toBe(true)
  await expect(page.getByRole("dialog", { name: /About Shelvi/ })).toBeVisible({
    timeout: 5_000,
  })
})

test("uses the compact XP shell proportions", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Desktop proportions only")
  const taskbar = page.getByLabel("Windows taskbar")
  await expect(taskbar).toHaveCSS("height", "30px")
  const shortcutIcon = page
    .getByRole("button", { name: "Open My Computer" })
    .locator(".pixel-icon")
  const iconBox = await shortcutIcon.boundingBox()
  expect(iconBox?.width).toBe(32)
  const taskIcon = taskbar.locator(".taskbar-app .pixel-icon").first()
  const taskIconBox = await taskIcon.boundingBox()
  expect(taskIconBox?.width).toBe(16)
})

test("supports XP desktop marquee selection", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Desktop selection only")
  await page.mouse.move(2, 2)
  await page.mouse.down()
  await page.mouse.move(82, 148, { steps: 8 })
  await expect(page.locator(".desktop-selection-box")).toBeVisible()
  await page.mouse.up()
  await expect(page.locator(".desktop-icon.is-selected")).toHaveCount(3)
})

test("shows an XP tray balloon once and can open Contact", async ({ page }) => {
  await page
    .getByRole("button", { name: "Show portfolio notification" })
    .click()
  const balloon = page.getByRole("status")
  await expect(balloon).toContainText("Welcome to Shelvi's portfolio")
  await balloon.getByRole("button", { name: "Contact Shelvi" }).click()
  await expect(page.getByRole("dialog", { name: "Contact Shelvi" })).toBeVisible()
})

test("loads the professional-first XP desktop without console errors", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await expect(page).toHaveTitle(
    "Shelvi Alferez — RevOps Architect | XP Portfolio",
  )
  await expect(page.getByRole("dialog", { name: /About Shelvi/ })).toBeVisible()
  await expect(page.getByText("I'm a RevOps Architect")).toBeVisible()
  await expect(page.getByText("Jane Doe")).toHaveCount(0)
  expect(errors).toEqual([])
})

test("Start menu toggles, dismisses, and launches every primary application", async ({
  page,
}) => {
  const start = page.getByRole("button", { name: "Open Start menu" })
  const menu = page.getByRole("menu", { name: "Start menu" })

  await start.click()
  await expect(menu).toBeVisible()
  await start.click()
  await expect(menu).toBeHidden()

  await start.click()
  await page.keyboard.press("Escape")
  await expect(menu).toBeHidden()

  await start.click()
  const viewport = page.viewportSize()
  await page.mouse.click((viewport?.width ?? 390) - 5, 5)
  await expect(menu).toBeHidden()

  const dialogNames = [
    /About Shelvi/,
    "My Projects",
    "Skills & Capabilities",
    "Services Control Panel",
    "My Games",
    "Contact Shelvi",
  ]
  for (let index = 0; index < dialogNames.length; index += 1) {
    await start.click()
    await menu.locator(".start-menu-primary button").nth(index).click()
    const dialog = page.getByRole("dialog", { name: dialogNames[index] })
    await expect(dialog).toBeVisible()
    await expect(menu).toBeHidden()
    await dialog.getByRole("button", { name: /^Close / }).click()
  }
})

test("Start menu restores a minimized app and brings an existing app forward", async ({
  page,
}) => {
  const start = page.getByRole("button", { name: "Open Start menu" })
  await start.click()
  await page
    .getByRole("menu", { name: "Start menu" })
    .locator(".start-menu-primary button")
    .nth(1)
    .click()

  const projects = page.getByRole("dialog", { name: "My Projects" })
  await projects.getByRole("button", { name: "Minimize My Projects" }).click()
  await expect(projects).toBeHidden()

  await start.click()
  await page
    .getByRole("menu", { name: "Start menu" })
    .locator(".start-menu-primary button")
    .nth(1)
    .click()
  await expect(projects).toBeVisible()

  const projectsZ = Number(
    await projects.evaluate((node) => getComputedStyle(node).zIndex),
  )
  const aboutZ = Number(
    await page
      .getByRole("dialog", { name: /About Shelvi/ })
      .evaluate((node) => getComputedStyle(node).zIndex),
  )
  expect(projectsZ).toBeGreaterThan(aboutZ)
})

test("All Programs launches apps and power actions require confirmation", async ({
  page,
}) => {
  const start = page.getByRole("button", { name: "Open Start menu" })
  await start.click()
  await page.getByRole("menuitem", { name: "All Programs" }).click()
  const programs = page.getByRole("menu", { name: "All Programs" })
  await expect(programs).toBeVisible()
  await programs.getByRole("menuitem", { name: "Recycle Bin" }).click()
  await expect(page.getByRole("dialog", { name: "Recycle Bin" })).toBeVisible()

  await start.click()
  await page.getByRole("button", { name: "Turn Off Computer" }).click()
  const power = page.getByRole("dialog", { name: "Turn off computer" })
  await expect(power).toBeVisible()
  await power.getByRole("button", { name: "Cancel" }).click()
  await expect(power).toBeHidden()

  await start.click()
  await page.getByRole("button", { name: "Log Off" }).click()
  const logoff = page.getByRole("dialog", { name: "Log Off Windows" })
  await expect(logoff).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(logoff).toBeHidden()
})

test("double-clicking the title-bar app icon closes a window", async ({ page }) => {
  const about = page.getByRole("dialog", { name: /About Shelvi/ })
  await about
    .getByRole("button", { name: "Application menu for About Shelvi" })
    .dblclick()
  await expect(about).toBeHidden()
})

test("opens projects, changes categories, and exposes a safe case-study link", async ({
  page,
}) => {
  const isMobile = (await page.viewportSize())?.width === 390
  if (isMobile) {
    await page
      .getByRole("dialog", { name: /About Shelvi/ })
      .getByRole("button", { name: /Close About Shelvi/ })
      .click()
    await page.getByRole("button", { name: "Open My Projects" }).click()
  } else {
    await page.getByRole("button", { name: "Open My Projects" }).dblclick()
  }
  const projects = page.getByRole("dialog", { name: "My Projects" })
  await expect(projects).toBeVisible()
  await projects.getByRole("button", { name: /HubSpot/ }).click()
  await projects
    .getByRole("option", { name: /Service Pipeline Redesign/ })
    .click()
  const link = projects.getByRole("link", { name: /View full project/ })
  await expect(link).toHaveAttribute(
    "href",
    /^https:\/\/shelvialferez\.notion\.site\//,
  )
  await expect(projects.getByText(/35% less manual follow-up/)).toBeVisible()
})

test("opens a reusable project gallery and a sandboxed desktop live preview", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Desktop embed only")

  await page.getByRole("button", { name: "Open My Projects" }).dblclick()
  const explorer = page.getByRole("dialog", { name: "My Projects" })
  await explorer.getByRole("button", { name: "Open Preview" }).click()

  const preview = page.getByRole("dialog", { name: /Project Preview/ })
  await expect(preview).toBeVisible()
  await expect(preview.getByText("1 / 2")).toBeVisible()
  await preview.getByRole("button", { name: "Next preview image" }).click()
  await expect(preview.getByText("2 / 2")).toBeVisible()

  const before = await preview.boundingBox()
  await preview.getByRole("button", { name: "Live demo" }).click()
  const frame = preview.locator("iframe")
  await expect(frame).toHaveAttribute(
    "sandbox",
    "allow-forms allow-popups allow-same-origin allow-scripts",
  )
  await expect(frame).toHaveAttribute(
    "src",
    "https://shelmecha.github.io/job-search-dashboard/",
  )
  await preview
    .frameLocator("iframe")
    .getByText(/Sniff & Fetch/)
    .first()
    .click()
  const after = await preview.boundingBox()
  expect(after?.x).toBe(before?.x)
  expect(after?.y).toBe(before?.y)

  await page
    .getByLabel("Windows taskbar")
    .getByRole("button", { name: "Open My Projects" })
    .click()
  await explorer.getByRole("button", { name: "Web Development" }).click()
  await explorer.getByRole("option", { name: /United Fitness/ }).click()
  await explorer.getByRole("button", { name: "Open Preview" }).click()
  await expect(
    page.getByRole("dialog", { name: /Project Preview/ }),
  ).toHaveCount(1)
  await expect(
    preview.getByText("United Fitness", { exact: true }),
  ).toBeVisible()
  await expect(preview.locator("iframe")).toHaveCount(0)
})

test("mobile project preview uses the local gallery and never loads an iframe", async ({
  page,
}, testInfo) => {
  test.skip(!testInfo.project.name.includes("mobile"), "Mobile behavior only")
  await page
    .getByRole("dialog", { name: /About Shelvi/ })
    .getByRole("button", { name: /Close About Shelvi/ })
    .click()
  await page.getByRole("button", { name: "Open My Projects" }).click()
  const explorer = page.getByRole("dialog", { name: "My Projects" })
  await explorer.getByRole("button", { name: "Open Preview" }).click()

  const preview = page.getByRole("dialog", { name: /Project Preview/ })
  await expect(preview).toBeVisible()
  await expect(preview.locator("iframe")).toHaveCount(0)
  await expect(
    preview.getByRole("link", { name: /Open live demo/ }),
  ).toHaveAttribute("href", "https://shelmecha.github.io/job-search-dashboard/")
  const dimensions = await page.evaluate(() => ({
    scroll: document.body.scrollWidth,
    viewport: innerWidth,
  }))
  expect(dimensions.scroll).toBe(dimensions.viewport)
})

test("supports minimize, restore, maximize, drag, and resize on desktop", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name.includes("mobile"),
    "Desktop window mechanics only",
  )
  const dialog = page.getByRole("dialog", { name: /About Shelvi/ })
  const before = await dialog.boundingBox()
  expect(before).not.toBeNull()

  const titlebar = dialog.locator(".xp-titlebar")
  await titlebar.dragTo(page.locator(".desktop-shell"), {
    targetPosition: { x: 520, y: 170 },
  })
  const dragged = await dialog.boundingBox()
  expect(dragged?.x).not.toBe(before?.x)

  await dialog.getByRole("button", { name: /Maximize About Shelvi/ }).click()
  const maximized = await dialog.boundingBox()
  expect(maximized?.width).toBe(1440)
  await dialog.getByRole("button", { name: /Restore About Shelvi/ }).click()

  await dialog.getByRole("button", { name: /Minimize About Shelvi/ }).click()
  await expect(dialog).toBeHidden()
  await page
    .getByLabel("Windows taskbar")
    .getByRole("button", { name: /Open About Shelvi/ })
    .click()
  await expect(dialog).toBeVisible()
})

test("opens all three browser games inside isolated frames", async ({
  page,
}) => {
  const gamesShortcut = page.getByRole("button", { name: "Open My Games" })
  const isMobile = (await page.viewportSize())?.width === 390
  if (isMobile) {
    await page
      .getByRole("dialog", { name: /About Shelvi/ })
      .getByRole("button", { name: /Close About Shelvi/ })
      .click()
    await gamesShortcut.click()
  } else {
    await gamesShortcut.dblclick()
  }

  const library = page.getByRole("dialog", { name: "My Games" })
  await expect(library).toBeVisible()
  const playButtons = library.getByRole("button", { name: "Play now" })
  for (let index = 0; index < 3; index += 1) {
    await playButtons.nth(index).click()
    if (index < 2) {
      await page
        .getByLabel("Windows taskbar")
        .getByRole("button", { name: "Open My Games" })
        .click()
      await expect(library).toBeVisible()
    }
  }

  for (const title of ["Retro Chess", "Retro Snake", "Space Impact"]) {
    const gameWindow = page.getByRole("dialog", { name: title })
    await expect(gameWindow).toBeVisible()
    const frame = gameWindow.locator("iframe")
    await expect(frame).toBeVisible()
    await expect(frame).toHaveAttribute("src", /games\/.+\/index\.html/)
  }
})

test("mobile mode uses one-tap, viewport-safe full-screen windows", async ({
  page,
}, testInfo) => {
  test.skip(!testInfo.project.name.includes("mobile"), "Mobile behavior only")
  const about = page.getByRole("dialog", { name: /About Shelvi/ })
  const box = await about.boundingBox()
  expect(box?.x).toBe(0)
  expect(box?.width).toBe(390)
  const dimensions = await page.evaluate(() => ({
    scroll: document.body.scrollWidth,
    viewport: innerWidth,
  }))
  expect(dimensions.scroll).toBe(dimensions.viewport)

  await about.getByRole("button", { name: /Close About Shelvi/ }).click()
  await page.getByRole("button", { name: "Open My Skills" }).click()
  await expect(
    page.getByRole("dialog", { name: "Skills & Capabilities" }),
  ).toBeVisible()
})

test("desktop shell has no serious automated accessibility violations", async ({
  page,
}) => {
  const results = await new AxeBuilder({ page }).exclude("iframe").analyze()
  const serious = results.violations.filter(
    (violation) =>
      violation.impact === "critical" || violation.impact === "serious",
  )
  expect(serious).toEqual([])
})
