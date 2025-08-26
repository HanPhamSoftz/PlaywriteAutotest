import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false, // Sequential execution for Excel tests
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 1, // Single worker for Excel tests
  timeout: 120000, // 2 phút timeout cho toàn bộ test
  expect: {
    timeout: 30000, // 30 giây timeout cho expect
  },
  reporter: [
    ["html", { open: "never" }],
    ["json", { outputFile: "playwright-report.json" }],
    ["line"],
  ],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 60000, // Tăng lên 60 giây
    navigationTimeout: 90000, // Tăng lên 90 giây
    // Cải thiện stability
    launchOptions: {
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-first-run",
        "--no-zygote",
        "--disable-gpu",
      ],
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Cấu hình riêng cho chromium
        viewport: { width: 1280, height: 720 },
        ignoreHTTPSErrors: true,
        // Tăng timeout cho chromium
        actionTimeout: 60000,
        navigationTimeout: 90000,
      },
    },
    // Uncomment for cross-browser testing
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
