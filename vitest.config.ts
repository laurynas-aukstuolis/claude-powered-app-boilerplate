import { defineConfig } from 'vitest/config'

// Deliberately standalone: this file does NOT import vite.config.ts and does NOT use
// @vitejs/plugin-react. Unit tests must keep passing unchanged when this project
// migrates from Vite to Next.js, so the test setup cannot depend on the build tool.
//
// No JSX transform is configured here because Vitest's bundled transformer (oxc)
// already honours "jsx": "react-jsx" from tsconfig.app.json. @vitejs/plugin-react is
// not needed: its job is Fast Refresh, which is a dev-server feature with no meaning
// in a single test run.
export default defineConfig({
  test: {
    // React Testing Library needs a DOM; jsdom provides one in plain Node.
    environment: 'jsdom',

    // describe/it/expect available without importing them. Mirrored by the
    // "vitest/globals" entry in tsconfig.app.json's `types`.
    globals: true,

    setupFiles: ['./src/test/setup.ts'],

    // Only colocated unit tests under src/. Without this, Vitest would also try to
    // run the Playwright specs in e2e/, which need a real browser and would fail.
    include: ['src/**/*.test.{ts,tsx}'],

    // Undo spies/mocks between tests so state can't leak across test files.
    restoreMocks: true,
  },
})
