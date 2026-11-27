# AGENTS.md

Single source of truth for AI agents (Antigravity, OpenAI Codex, Claude Code via `CLAUDE.md`).

## What this is
`ak-agent`: a React SaaS admin with two business modules:
- **Citywalk** — city walking spots (自习室/书店/博物馆/星店) + approval of applications.
- **Summer camp (夏令营)** — group-buy campaigns, tiered pricing, areas/classes, group progress.

Backend is mocked: real `fetch('/api/v1/...')` served by a Vite plugin from `mock/seeds/*.json`.

## Stack
React 18 · TypeScript (strict) · Vite · **Ant Design v5** · React Router 6 · TanStack Query · Zod · Vitest + Testing Library · pnpm.
Do not upgrade to React 19 (antd v5 targets React 18).

## Commands
| Task | Command |
| --- | --- |
| Dev server (with mock API) | `pnpm dev` |
| **Full gate (run before finishing)** | `pnpm check` |
| Unit/integration tests | `pnpm test` |
| Types / lint | `pnpm typecheck` / `pnpm lint` |
| Architecture boundaries | `pnpm arch:lint` |
| Harness integrity | `pnpm harness:check` |

`pnpm check` = harness:check → arch:lint → typecheck → lint → test → build.

## Layers (dependencies point down only)
```
features/        pages & layout (declarative config of shared components)
components/shared/  generic SchemaDataTable, SchemaDrawerForm, ResourceCrudPage (no domain imports)
services/        fetch client + per-resource services (no UI imports, never imports mock/)
contracts/       Zod schemas + types + labels (imports only zod)
mock/            mock engine, seeds, Vite plugin (used by Vite config and src/test only)
```
Enforced by `scripts/harness/arch-lint.mjs`; details in `docs/architecture.md`.

## Rules
- Add or change CRUD pages by configuring `ResourceCrudPage`; do not hand-roll Table + Drawer + Form.
- Zod schema in `src/contracts` is the single validator and type source. Change contract → update seeds, `mock/mock-engine.ts`, `docs/api-contract.md`, tests.
- Use `App.useApp()` for `message`/`modal`, not static antd calls.
- Components must not import `mock/`. Tests get the mock via `src/test/setup.ts`.
- API envelope: `{ code: 0, message, data }`. Switch backend with `VITE_API_MODE=remote` + `VITE_API_BASE_URL` (see `.env.example`).
- Never commit `.env.local` or `mock/.runtime-db.json`. Never force-push.

## Skills (progressive disclosure, in `.agents/skills/`)
- `crud-module-generator` — add a new CRUD module end to end.
- `mock-api-contract` — evolve contracts/mock/API docs, switch to a real backend.
- `harness-doctor` — diagnose/fix harness drift across the three agents.

## Harness map
- Hooks (guard dangerous commands, validate seeds, block finishing on arch violations): `.agents/hooks.json` (Antigravity), `.claude/settings.json` (Claude Code); both call `scripts/harness/*.mjs`.
- Codex: `.codex/config.toml` (sandbox + approvals). Codex/Antigravity read this file and `.agents/skills/`; Claude Code reads `CLAUDE.md` and `.claude/skills/` (symlinks to `.agents/skills/`).
