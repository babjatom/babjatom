# AGENTS.md

Instructions for every AI agent and contributor in this repository. This is the only place the workflow is described.

- `README.md` is the GitHub profile page. Keep it short.
- [`tomi-playground/`](tomi-playground/) is the Vite + React site at tomibabjak.dev. App changes go here.

Everything committed here is public forever, including history.

## Commands

Run from `tomi-playground/` (Node 22, pnpm):

- `pnpm install`: run first on a new machine.
- `pnpm dev`: local site.
- `pnpm check`: lint, test and build. It must pass before you push.
- `pnpm cv`: print `cv/cv.html` to the public PDF. Run it after every CV edit, then look at the pages.

## Rules

- Visitor-facing behavior starts in [`specs/*.feature`](tomi-playground/specs/README.md). Update the scenario, then the test, then the code. Put `// Scenario: <name>` above the test, or `pnpm check` fails.
- To add, rename or remove a page, change `src/App.tsx`, the `pages` array in `src/presentation/shell/app-shell.tsx`, the navigation tests and the route list in `tomi-playground/README.md` together.
- Tag unfinished scenarios `@wip` and keep them out of the menu.
- Put UI in `src/presentation/<feature>/`. Reuse the CSS-variable themes instead of fixed colors.
- Keep Vite `base: '/'` and `.github/workflows/deploy.yml` as they are. The custom domain depends on them.
- When you add or remove a bundled asset, update `NOTICE.md`.

## Never commit

- Secrets, tokens or real `.env` values. Only `.env.example` with empty placeholders.
- Private material such as interview notes or compensation.
- `node_modules/`, `dist/` or model weights.

`VITE_*` values end up in the public bundle, so never put a server credential in one.

## Git

- Open a PR for every change. `main` is squash-only and deploys on merge.
- The PR title becomes the commit on `main`, so write it as a Conventional Commit, for example `feat(tomi-playground): add analytics page`. CI checks it.
- Any branch name is fine. One logical change per PR.
- If `main` moved, rebase the branch. Do not merge `main` into it.

## Cursor

Cursor also loads `.cursor/` (rules, skills and hooks). The hooks need `jq`. Test them with `bash scripts/hooks-smoke.sh`.
