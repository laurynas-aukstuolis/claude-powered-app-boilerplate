import { expect, test } from '@playwright/test'

// Smoke test: proves the app builds, serves, hydrates and renders. If this fails,
// nothing else about an e2e suite is worth debugging yet.
test('renders the app heading', async ({ page }) => {
  // Relative URL resolves against `baseURL` in playwright.config.ts.
  await page.goto('/')

  // Role-based query rather than a CSS selector: it asserts the heading is a real
  // heading in the accessibility tree, and survives restyling.
  await expect(page.getByRole('heading', { name: 'Claude-powered app' })).toBeVisible()
})
