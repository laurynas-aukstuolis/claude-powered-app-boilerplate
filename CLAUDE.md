# CLAUDE.md

Instructions for every agent working in this repository. Read this before changing code.

This file has two parts. **Part 1 is generic** and is meant to be carried, unchanged,
into every project created from this template. **Part 2 is project-specific** and must
be filled in per project.

---

# Part 1 — Generic (keep across projects)

## The script contract

Only ever call these npm scripts. Never call `vite`, `next`, `tsc`, `eslint`,
`vitest` or `playwright` directly, and never add a tool binary to CI or to a prompt.
The scripts are the stable interface; what they run underneath is free to change.

| Script              | Purpose                       | When to run it                                        |
| ------------------- | ----------------------------- | ----------------------------------------------------- |
| `npm ci`            | Install from the lockfile     | Once, before anything else                            |
| `npm run dev`       | Local dev server              | Never in CI or in an unattended run — it blocks       |
| `npm run lint`      | ESLint **and** Prettier check | After any code change                                 |
| `npm run format`    | Prettier write                | When `lint` reports formatting problems               |
| `npm run typecheck` | `tsc`, no emit                | After any change to types or component props          |
| `npm test`          | Unit tests, single run        | After any behaviour change                            |
| `npm run build`     | Production build              | Before opening a PR                                   |
| `npm run test:e2e`  | Playwright end-to-end         | When routing, page structure or critical flows change |

Before opening a PR, run: `npm run lint && npm run typecheck && npm test && npm run build`.

This contract is why switching from Vite to Next.js only requires changing what these
scripts do. If you find yourself wanting to change CI or a workflow to accommodate a
build-tool change, you are solving it in the wrong place.

## Testing expectations

- A change in behaviour without a test is incomplete. This includes bug fixes — add
  the test that would have caught it.
- Unit tests live next to the code they test: `Thing.tsx` -> `Thing.test.tsx`.
- Test observable behaviour through the public interface. Query by role or visible
  text, not by CSS class or test id, unless there is genuinely no accessible handle.
- A test that passes whether or not the feature works is worse than no test.
- End-to-end tests are for critical user journeys only. Keep them few and fast.

## Never weaken a check to make it pass

Do not add `eslint-disable`, `@ts-expect-error`, `@ts-ignore`, `test.skip`, `it.only`,
or `as any`; do not relax `strict` or any `tsconfig` flag; do not delete or loosen an
assertion; do not remove a rule from `eslint.config.js`. If a check is genuinely wrong,
say so in the PR and leave it failing rather than silencing it. A narrow, single-line
suppression with a comment explaining why is acceptable only when there is no
alternative — and it belongs in the PR description.

## Commit style

Conventional Commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`, `ci:`.
Small, logical commits. The subject line says what changed; the body says why.

## Scope discipline

Do only what the issue asks. No drive-by refactors, renames, reformatting, dependency
bumps, or "while I was in there" fixes. Note anything else you spot under
_Out of scope / follow-ups_ in the PR description instead.

Do not add dependencies unless the task requires it. If you must, justify it in the PR.

## Files agents must not modify without an explicit request

Do not touch these unless the issue specifically asks you to. If it does, open the PR
as a draft and flag it at the top of the description.

- `.github/**` — workflows, agent prompts, issue templates, CODEOWNERS, Dependabot
- `.claude/**` — agent permissions and subagent definitions
- CI and deployment configuration
- `CLAUDE.md` — this file

## Secrets

Never read, print, create or commit secrets, tokens, `.env` files or credentials.
Never put a real API key in code, tests or fixtures. Use environment variables and
test-mode values. `.claude/settings.json` denies reading `.env*`; do not work around it.

---

# Part 2 — Project-specific (fill this in)

## Stack

Current state is the template's Vite skeleton:

- **Build tool:** Vite 8
- **Framework:** React 19, function components only
- **Language:** TypeScript 6, `strict` plus `noUncheckedIndexedAccess`
- **Unit tests:** Vitest 5 + React Testing Library + jsdom, config in `vitest.config.ts`
- **E2E:** Playwright, Chromium only, config in `playwright.config.ts`
- **Lint/format:** ESLint 10 flat config + Prettier
- **Node:** pinned in `.nvmrc`

TODO: update this list if the project migrates to Next.js or adds a framework.

## Architecture

TODO: describe the shape of the app — rendering model (SPA / SSR / static), data
fetching approach, state management, routing, and any offline or PWA behaviour.

The skeleton is a client-rendered SPA with no router, no data fetching and no state
management. Nothing has been chosen yet.

## Folder structure

```
src/
  components/     Presentational components, colocated .test.tsx files
  test/setup.ts   Vitest setup — registers jest-dom matchers
  App.tsx         Root component
  main.tsx        Entry point, mounts App
e2e/              Playwright specs
.github/
  prompts/        Agent prompts, loaded by the workflows
  claude/         Agent tool allowlists for CI
```

TODO: add the directories this project actually grows — `hooks/`, `lib/`, `routes/`,
`features/`, `api/` — and say what belongs in each.

## Conventions

- Components: named exports, `PascalCase` file matching the component name.
- Props: a `type` alias named `<Component>Props`, not an `interface`.
- No default exports except `App.tsx` and framework-required entry points.

TODO: add styling approach (CSS modules / Tailwind / styled-components), form and
validation libraries, and error-handling patterns once chosen.

## Domain notes

TODO: the things that are not obvious from reading the code — business rules, what
the product actually does, vocabulary, units, edge cases that have bitten before,
and anything an agent would otherwise guess wrong.
