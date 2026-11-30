# Setup checklist for a new project

Work through this once per repository created from this template. GitHub's
"Use this template" copies files only — **secrets, labels, branch protection, app
installations and repository settings are not copied**, and the agent workflows stay
inert until you add them.

Until step 1 is done, the Claude workflows skip with a `::notice::` rather than
failing. That is expected, not a broken setup.

---

## 1. Add the `CLAUDE_CODE_OAUTH_TOKEN` secret

Generate a token on the machine where you use Claude Code:

```bash
claude setup-token
```

Then add it at **Settings → Secrets and variables → Actions → New repository secret**:

- Name: `CLAUDE_CODE_OAUTH_TOKEN`
- Value: the token from the command above

Both agent workflows read this name. Nothing else in the repo needs a secret.

## 2. Grant the Claude GitHub app access to this repository

App installations are per-repository and are not inherited from the template. Go to
**github.com/settings/installations → Claude → Configure**, and add this repository to
the list of repositories it can access.

Symptom if you skip this: the agent still runs and still opens its PR — that part
uses the workflow's own token, not the app. What breaks is everything _after_ that
PR exists. GitHub refuses to let a workflow run triggered by its own default token
start other workflows (an anti-loop rule), so `ci.yml` and the reviewer agent never
fire on the agent's PR, and it sits there with no checks at all. This is unverified
against this exact repo — confirm it with the smoke test in step 8.

## 3. Create the `agent` label

New repositories get GitHub's default labels, not the template's. Create it:

```bash
gh label create agent --description "Claude implementer agent should pick this up" --color 5319E7
```

`.github/workflows/claude-implement.yml` triggers on this exact label name. If you
rename it, change `label_trigger` and the `if:` expression in that workflow too.

## 4. Turn on branch protection for `main`

**Settings → Branches → Add branch ruleset** (or classic branch protection) for `main`:

- Require a pull request before merging
- Require status checks to pass, and mark these two as required — the names must match
  the job names in `.github/workflows/ci.yml` exactly:
  - `Checks (lint, typecheck, test, build)`
  - `E2E (Playwright, Chromium)`
- Require branches to be up to date before merging
- Do **not** require the Claude workflows as checks. They skip when the secret is
  absent, and a required check that skips blocks every merge.
- Leave **"Do not allow bypassing the above settings" unticked** — see the warning below
- Optionally: require review from Code Owners (see step 5)

Required status checks are what actually stop the implementer agent merging unreviewed
code, independently of what its prompt says.

### Warning: "Require review from Code Owners" can lock you out of your own PRs

GitHub does not let anyone approve their own pull request. On a solo project where you
are the only code owner, that cuts both ways:

| PR author                         | Can the owner review be satisfied? |
| --------------------------------- | ---------------------------------- |
| Implementer agent (`claude[bot]`) | Yes — you review it                |
| `dependabot[bot]`                 | Yes                                |
| **You**                           | **No**                             |

So if you enable Code Owners review, keep admin bypass available (leave "Do not allow
bypassing the above settings" unticked). Agent and Dependabot PRs still surface the
review requirement; your own PRs stay mergeable.

If that feels fiddly, skip Code Owners review entirely. Required status checks plus
"require a pull request" already cover the thing you actually care about.

## 5. Check CODEOWNERS

`.github/CODEOWNERS` ships with **live rules naming the template owner**, so a new repo
under the same account needs no edit. Change the username only if this project belongs
to someone else, or if you add collaborators who should own those paths.

Two failure modes to know about:

- The username must exist **and have write access to this repo**, or GitHub shows an
  `Unknown owner ... make sure @name exists and has write access` banner on every pull
  request. A bad username is **not** silently ignored.
- The rules do nothing at all until "Require review from Code Owners" is enabled in
  step 4 — and before enabling it, read the warning there.

## 6. Fill in Part 2 of `CLAUDE.md`

`CLAUDE.md` Part 1 is generic and should be left alone. Part 2 has `TODO:` markers for
stack, architecture, folder structure, conventions and domain notes. Fill these in
before the first agent run — every agent reads this file on every run, and vague
project notes are the single biggest cause of an agent guessing wrong.

Search for `TODO:` to find them all.

## 7. Rename the project

- `package.json` → `name`
- `index.html` → `<title>`
- `src/App.tsx` → the `<h1>` text, and `e2e/smoke.spec.ts` which asserts on it
- `README.md` → replace this template's README with the project's own

## 8. Verify the setup end to end

```bash
nvm use && npm ci && npm run lint && npm run typecheck && npm test && npm run build
```

Then open a throwaway issue with the **Agent task** form, add the `agent` label, and
confirm three things, in order: a PR appears, `ci.yml` runs automatically on it with
no manual nudge, and the reviewer agent comments on it. The middle one is the part
that depends on step 2 actually having taken effect — see the note there.

---

## Troubleshooting

**The Claude workflow skipped.** Check the run log for the preflight notice — if it
says the token is not set, step 1 is incomplete. If the preflight job itself was
skipped, the trigger did not match: the actor must be the repository owner, the label
must be exactly `agent`, and a comment must contain `@claude`.

**`GitHub Actions is not permitted to create or approve pull requests`.** Enable
**Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create
and approve pull requests**. This only applies when the agent falls back to the
built-in `GITHUB_TOKEN` rather than the Claude app installation from step 2.

**E2E fails in CI but passes locally.** The CI job installs Chromium with
`--with-deps`; locally you may have a stale browser. Run
`npx playwright install --with-deps chromium`.

---

## Migrating to Next.js

The script contract exists so that this migration touches build configuration and
nothing else. **Do not change `.github/` or `.claude/` as part of a migration.** If a
migration seems to require a CI change, something has broken the contract.

### What changes

| File                             | Change                                                                   |
| -------------------------------- | ------------------------------------------------------------------------ |
| `package.json`                   | `dev` → `next dev`, `build` → `next build`, add `next` and remove `vite` |
| `vite.config.ts`                 | Delete. Replace with `next.config.ts`                                    |
| `index.html`                     | Delete. Next owns the document; use `app/layout.tsx`                     |
| `src/main.tsx`                   | Delete. Next owns mounting                                               |
| `src/App.tsx`                    | Becomes `app/page.tsx`                                                   |
| `tsconfig.app.json`              | Add Next's plugin and `.next/types`; keep every `strict` flag            |
| `.github/workflows/ci.yml`       | **No change**                                                            |
| `.github/workflows/claude-*.yml` | **No change**                                                            |
| `CLAUDE.md` Part 2               | Update the stack and architecture sections                               |

### What must not change

- The seven script names, and what each one means. `build` must still fail the build
  on a type error, and `lint` must still cover both ESLint and Prettier.
- `vitest.config.ts` must stay standalone. It does not import the build config and
  does not use `@vitejs/plugin-react`, which is exactly why unit tests survive this
  migration untouched. Do not "simplify" it by importing `next.config.ts`.
- `test:e2e` must still start the app itself via Playwright's `webServer`. Change the
  `command` only if `npm run dev` stops being the right way to serve it — and prefer
  `npm run build && npm run start` against a production build once the app has
  server-rendered routes.

### Order of work

1. Migrate the build (`dev`, `build`) and get the app rendering.
2. Confirm `npm test` still passes with **no changes to `vitest.config.ts`**. If it
   does not, fix the cause rather than the test config.
3. Update `typecheck` for Next's generated types.
4. Point `test:e2e` at the production build if the app now does server rendering.
5. Update `CLAUDE.md` Part 2 last, once the shape has settled.
