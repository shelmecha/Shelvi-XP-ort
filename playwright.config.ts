import { defineConfig, devices } from "@playwright/test"

const remoteBaseUrl = process.env.PLAYWRIGHT_BASE_URL

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: { timeout: 7_500 },
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: remoteBaseUrl ?? "http://127.0.0.1:8443",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: remoteBaseUrl
    ? undefined
    : {
        command: "pnpm dev",
        url: "http://127.0.0.1:8443",
        reuseExistingServer: true,
        timeout: 120_000,
      },
})
