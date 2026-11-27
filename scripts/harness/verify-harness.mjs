#!/usr/bin/env node
// Verifies the multi-agent harness (Claude Code / Antigravity / Codex) is intact and has not drifted.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { REPO_ROOT, walk } from './lib.mjs'

const failures = []
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : detail ? ` -> ${detail}` : ''}`)
  if (!ok) failures.push(name)
}
const p = (...s) => path.join(REPO_ROOT, ...s)
const read = (f) => (fs.existsSync(p(f)) ? fs.readFileSync(p(f), 'utf8') : '')
const json = (f) => {
  try {
    return JSON.parse(read(f))
  } catch {
    return null
  }
}

// 1. Instruction files
for (const f of ['AGENTS.md', 'docs/architecture.md', 'docs/api-contract.md', '.codex/config.toml']) check(`${f} exists`, read(f).trim().length > 0)
check('CLAUDE.md imports @AGENTS.md', /^@AGENTS\.md$/m.test(read('CLAUDE.md')))
check('AGENTS.md stays concise (<= 130 lines)', read('AGENTS.md').split('\n').length <= 130)
check('.codex/config.toml sets approval_policy + sandbox_mode', /approval_policy\s*=/.test(read('.codex/config.toml')) && /sandbox_mode\s*=/.test(read('.codex/config.toml')))

// 2. Hook configs
const ag = json('.agents/hooks.json')
check('.agents/hooks.json parses', Boolean(ag))
const agHook = ag && Object.values(ag)[0]
check('Antigravity hooks: grouped Pre/PostToolUse + flat Stop', Boolean(agHook?.PreToolUse?.[0]?.hooks && agHook?.PostToolUse?.[0]?.hooks && agHook?.Stop?.[0]?.command))
const cl = json('.claude/settings.json')
check('.claude/settings.json parses with permissions + hooks', Boolean(cl?.permissions?.deny && cl?.hooks?.PreToolUse && cl?.hooks?.Stop))
const scriptRefs = [
  ...JSON.stringify(ag ?? {}).matchAll(/\.\.\/(scripts\/harness\/[\w.-]+)/g),
  ...JSON.stringify(cl ?? {}).matchAll(/\.\/(scripts\/harness\/[\w.-]+)/g),
].map((m) => m[1])
check('hook commands reference existing scripts', scriptRefs.length >= 6 && scriptRefs.every((s) => fs.existsSync(p(s))), scriptRefs.join(', '))

// 3. Skills (single source in .agents/skills, symlinked for Claude Code)
const skillDirs = fs.existsSync(p('.agents/skills')) ? fs.readdirSync(p('.agents/skills')) : []
check('at least 3 skills defined', skillDirs.length >= 3)
for (const s of skillDirs) {
  const text = read(`.agents/skills/${s}/SKILL.md`)
  const fm = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  check(`skill ${s}: frontmatter name matches dir + description`, new RegExp(`^name:\\s*${s}\\s*$`, 'm').test(fm) && /^description:\s*\S/m.test(fm))
  const link = p('.claude/skills', s)
  const isLink = fs.existsSync(link) && fs.lstatSync(link).isSymbolicLink() && fs.existsSync(path.join(link, 'SKILL.md'))
  check(`skill ${s}: .claude/skills symlink resolves`, isLink)
}

// 4. Hook smoke tests (both protocols)
const run = (script, payload) => {
  const r = spawnSync(process.execPath, [p('scripts/harness', script)], { input: JSON.stringify(payload), encoding: 'utf8', cwd: p('.agents') })
  let out = null
  try {
    out = JSON.parse(r.stdout.trim() || '{}')
  } catch {
    /* non-JSON stdout */
  }
  return { status: r.status, out, stderr: r.stderr }
}
const agBash = (cmd) => ({ hookEventName: 'PreToolUse', toolCall: { name: 'run_command', args: { CommandLine: cmd } } })
const clBash = (cmd) => ({ hook_event_name: 'PreToolUse', tool_input: { command: cmd } })
check('guard: Antigravity denies git push --force', run('guard-command.mjs', agBash('git push --force origin main')).out?.decision === 'deny')
check('guard: Antigravity does not deny pnpm test', run('guard-command.mjs', agBash('pnpm test')).out?.decision === 'ask')
check('guard: Claude Code blocks rm -rf / with exit 2', run('guard-command.mjs', clBash('rm -rf /')).status === 2)
check('guard: Claude Code allows pnpm test with exit 0', run('guard-command.mjs', clBash('pnpm test')).status === 0)
check('post-edit: Antigravity returns {}', Object.keys(run('post-edit-check.mjs', { hookEventName: 'PostToolUse' }).out ?? { x: 1 }).length === 0)
check('stop: Antigravity loop guard allows when continuationActive', run('stop-verify.mjs', { hookEventName: 'Stop', continuationActive: true }).out?.decision === 'allow')
check('stop: Claude Code loop guard allows when stop_hook_active', Object.keys(run('stop-verify.mjs', { hook_event_name: 'Stop', stop_hook_active: true }).out ?? { x: 1 }).length === 0)

// 5. Mock seeds
const REQUIRED = {
  'citywalk-spots.json': ['id', 'item_type', 'country_code', 'city_code', 'city_name', 'name', 'landmark', 'address', 'business_time', 'wxphone', 'approval_status', 'status'],
  'summer-camps.json': ['id', 'action_title', 'action_corp', 'corp_phone', 'action_addr', 'action_duration_time', 'action_count_type', 'action_total_members', 'action_areas', 'action_classes', 'action_rules', 'groups'],
}
for (const f of walk(p('mock/seeds'), ['.json']).map((x) => path.basename(x))) {
  const rows = json(`mock/seeds/${f}`)
  const ok = Array.isArray(rows) && rows.length > 0 && rows.every((r) => (REQUIRED[f] ?? ['id']).every((k) => r[k] !== undefined)) && new Set(rows.map((r) => r.id)).size === rows.length
  check(`seed ${f}: non-empty, required fields, unique ids`, ok)
}

console.log(failures.length ? `\nharness:check FAILED (${failures.length})` : '\nharness:check passed')
process.exit(failures.length ? 1 : 0)
