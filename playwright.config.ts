import { defineConfig, devices } from '@playwright/test'

const PORT = 5173
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',

  // Fail the run instead of passing silently if someone commits `test.only`.
  forbidOnly: !!process.env['CI'],

  // One retry in CI only, to absorb genuine flake without hiding local failures.
  retries: process.env['CI'] ? 1 : 0,

  // Deterministic, lower-memory runs on GitHub's 2-core runners.
  workers: process.env['CI'] ? 1 : undefined,

  // 'html' writes playwright-report/, which ci.yml uploads as an artifact on failure.
  // 'never' stops the report server from blocking a CI job after the run.
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: BASE_URL,
    // Only keep debugging payloads for failures, so artifacts stay small.
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  // Chromium only for now: three browsers would triple CI minutes for little extra
  // signal on a smoke test. Add firefox/webkit here when a project needs them.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  // Playwright starts the app itself, so `npm run test:e2e` is a single command in
  // CI and locally. It calls `npm run dev` rather than `vite` to honour the script
  // contract — after a Next.js migration this line still works untouched.
  webServer: {
    command: 'npm run dev',
    url: BASE_URL,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
})
