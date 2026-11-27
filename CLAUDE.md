@AGENTS.md

# Claude Code notes
- Project hooks and permissions live in `.claude/settings.json` (commands run from the repo root; they call `scripts/harness/*.mjs`).
- Skills in `.claude/skills/` are symlinks to `.agents/skills/` — edit the originals, never the links.
- Personal overrides go in `.claude/settings.local.json` (git-ignored).
- Finish every task with `pnpm check`; the Stop hook blocks finishing while `pnpm arch:lint` fails.
