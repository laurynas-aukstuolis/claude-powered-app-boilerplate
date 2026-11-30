// Runs once before every unit test file (wired up via `setupFiles` in vitest.config.ts).

// Adds DOM-aware matchers such as toBeInTheDocument() and toHaveAttribute().
// The '/vitest' entry point registers them with Vitest's `expect` and also
// auto-registers cleanup, so no manual afterEach is needed here.
import '@testing-library/jest-dom/vitest'
