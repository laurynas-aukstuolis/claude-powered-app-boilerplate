# claude-powered-app-boilerplate

A GitHub **template repository** for AI-assisted React projects.

Start a project from it with **Use this template**, work through [SETUP.md](SETUP.md),
and you get a small Vite + React + TypeScript app wired into a workflow where you file
an issue from your phone, an agent implements it, CI checks it, a second agent reviews
it, and you merge.

It is deliberately small. There is one component, one unit test, one e2e test and no
opinions about routing, styling or state — those belong to the project, not the
template.

## The workflow

```mermaid
flowchart TD
    A["You file an issue<br/><i>Agent task form, from a phone</i>"] --> B{"Add the<br/><code>agent</code> label"}
    B --> C["<b>claude-implement.yml</b><br/>Implementer agent"]
    C --> D{"Issue clear<br/>enough?"}
    D -- "No" --> E["Agent comments<br/>with questions"]
    E --> A
    D -- "Yes" --> F["Branch + commits<br/><code>agent/issue-N-slug</code>"]
    F --> G["Pull request opened"]

    G --> H["<b>ci.yml</b><br/>lint · typecheck · test · build<br/>+ Playwright e2e"]
    G --> I["<b>claude-review.yml</b><br/>Reviewer agent"]
    I --> J["One review comment,<br/>worst finding first"]

    H --> K{"You review"}
    J --> K
    K -- "Changes needed" --> L["Comment <code>@claude</code><br/>on the PR"]
    L --> C
    K -- "Looks good" --> M["Merge to main"]

    style C fill:#5319e7,color:#fff
    style I fill:#5319e7,color:#fff
    style H fill:#1f6feb,color:#fff
    style M fill:#1a7f37,color:#fff
```

Two things make this safe rather than alarming:

- **Only the repository owner can trigger an agent.** Enforced in the workflow itself,
  twice — see `.github/workflows/claude-implement.yml`.
- **The agent cannot merge its own work.** Branch protection (SETUP.md step 4) requires
  CI to pass and a human to merge. The reviewer agent holds a read-only token and can
  only comment.

## Running things locally

```bash
nvm use        # Node version comes from .nvmrc
npm ci
npm run dev    # http://localhost:5173
```

### The script contract

CI, both agents and `CLAUDE.md` only ever call these seven scripts — never `vite`,
`next`, `tsc`, `eslint`, `vitest` or `playwright` directly:

| Script              | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Dev server on port 5173                      |
| `npm run build`     | Type-check, then production build to `dist/` |
| `npm run lint`      | ESLint **and** `prettier --check`            |
| `npm run format`    | `prettier --write`                           |
| `npm run typecheck` | `tsc`, no emit                               |
| `npm test`          | Unit tests, single run                       |
| `npm run test:e2e`  | Playwright, starts the app itself            |

This indirection is the whole point: migrating a project from Vite to Next.js changes
what these scripts run and nothing in CI or agent configuration. See
[SETUP.md → Migrating to Next.js](SETUP.md#migrating-to-nextjs).

Before opening a PR:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

End-to-end tests need a browser downloaded once:

```bash
npx playwright install --with-deps chromium
npm run test:e2e
```

## What's in here

```
src/
  components/Greeting.tsx       Example component with a prop
  components/Greeting.test.tsx  Its unit test — copy this pattern
  App.tsx, main.tsx             Root component and entry point
e2e/smoke.spec.ts               Loads the app, checks the heading is visible

CLAUDE.md                       Instructions every agent reads. Part 1 generic,
                                Part 2 project-specific with TODOs
SETUP.md                        Per-project checklist + Next.js migration guide

.claude/
  settings.json                 Shared permissions for interactive agent runs
  agents/planner.md             Subagent: issue -> plan, read-only
  agents/test-writer.md         Subagent: tests only, never production code

.github/
  prompts/implementer.md        Implementer agent prompt
  prompts/reviewer.md           Reviewer agent prompt
  claude/*-settings.json        Per-role tool allowlists for the CI agents
  workflows/ci.yml              lint/typecheck/test/build + e2e
  workflows/claude-implement.yml
  workflows/claude-review.yml
  ISSUE_TEMPLATE/               Agent task + bug forms, phone-friendly
```

Prompts are plain Markdown loaded by the workflows, so you can rewrite how an agent
behaves without touching any workflow logic.

## Stack

Vite 8 · React 19 · TypeScript 6 (`strict`) · Vitest 5 + React Testing Library ·
Playwright (Chromium) · ESLint 10 flat config + Prettier · Node pinned in `.nvmrc`.

TypeScript is pinned to the 6.x line, not 7.x: `typescript-eslint@8` declares a peer
range of `typescript >=4.8.4 <6.1.0`, so TypeScript 7 would break `npm run lint`.
Revisit when typescript-eslint ships TypeScript 7 support.
