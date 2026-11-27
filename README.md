# AK Agent — SaaS Admin

React + Ant Design v5 admin with **Citywalk** and **夏令营 (Summer camp)** modules, a mock backend, and an AI-agent harness for Claude Code / Antigravity / Codex.

```bash
pnpm install
pnpm dev        # http://localhost:5173 , mock API at /api/v1
pnpm check      # harness + arch lint + typecheck + lint + tests + build
```

- Reusable CRUD building blocks: `src/components/shared` (`SchemaDataTable`, `SchemaDrawerForm`, `ResourceCrudPage`).
- Mock data: `mock/seeds/*.json` (desensitized static seed datasets); use the header "重置演示数据" button to reset.
- Backend collaboration: `docs/api-contract.md`; set `VITE_API_MODE=remote` + `VITE_API_BASE_URL` (see `.env.example`).
- Agents: read `AGENTS.md` (Claude Code via `CLAUDE.md`); skills in `.agents/skills`; hooks in `.agents/hooks.json` and `.claude/settings.json`; Codex config in `.codex/config.toml`.
