---
name: harness-doctor
description: Use when agent configuration seems broken or inconsistent (hooks not firing, skills missing for Claude Code, AGENTS.md/CLAUDE.md drift), or after editing anything under .agents/, .claude/, .codex/, AGENTS.md, CLAUDE.md or scripts/harness/.
---

# Harness doctor

1. Run `pnpm harness:check`. Each line is `PASS`/`FAIL`; fix every `FAIL`, then rerun.
2. Common fixes:
   - `CLAUDE.md imports @AGENTS.md` fails → first line of `CLAUDE.md` must be `@AGENTS.md`; keep rules only in `AGENTS.md`.
   - `.claude/skills symlink` fails → `ln -sfn ../../.agents/skills/<name> .claude/skills/<name>`.
   - hook scripts missing → Antigravity hooks run from `.agents/` (`node ../scripts/harness/x.mjs`); Claude Code runs from repo root (`node ./scripts/harness/x.mjs`).
   - Skill frontmatter → `name` must equal the directory name; `description` must say when to use it.
3. Protocol notes: Antigravity payloads are camelCase (`hookEventName`, `toolCall.args.CommandLine`, `continuationActive`) and answer with `{"decision": ...}`; Claude Code payloads are snake_case (`tool_input.command`, `stop_hook_active`) and block with exit code 2 / `{"decision":"block"}`. `scripts/harness/*.mjs` support both; keep them in sync.
4. Single source of truth: edit `AGENTS.md` and `.agents/skills/*` only.
