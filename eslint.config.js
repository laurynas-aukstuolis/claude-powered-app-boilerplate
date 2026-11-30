import js from '@eslint/js'
import prettierConfig from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// ESLint "flat config". Order matters: later entries override earlier ones.
export default tseslint.config(
  // Build output and reports are generated, never hand-edited.
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results'] },

  js.configs.recommended,

  // Non-type-aware TypeScript rules. To upgrade to the stricter type-aware set,
  // swap this for `tseslint.configs.recommendedTypeChecked` and add
  // `languageOptions: { parserOptions: { projectService: true } }`. Left off by
  // default because it roughly triples lint time on every CI run and agent turn.
  tseslint.configs.recommended,

  // Rules of Hooks + exhaustive-deps. In eslint-plugin-react-hooks v7 the flat
  // configs live under `configs.flat`; the top-level `configs['recommended-latest']`
  // is still eslintrc-shaped and makes ESLint 10 throw on the `plugins` array.
  reactHooks.configs.flat['recommended-latest'],

  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
    },
  },

  {
    // Config files and Playwright specs run in Node, not the browser.
    files: ['*.config.ts', 'eslint.config.js', 'e2e/**/*.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },

  // MUST be last: turns off every stylistic rule that would fight Prettier.
  // `npm run lint` then runs `prettier --check` separately for formatting.
  prettierConfig,
)
