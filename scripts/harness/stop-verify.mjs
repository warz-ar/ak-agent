#!/usr/bin/env node
// Stop hook: refuse to finish while architecture lint fails. Guards against loops via continuationActive / stop_hook_active.
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { REPO_ROOT, emit, isAntigravity, readStdinJson } from './lib.mjs'

const payload = readStdinJson()
const antigravity = isAntigravity(payload)
const allow = () => {
  if (antigravity) emit({ decision: 'allow' })
  else emit({})
  process.exit(0)
}

if (payload?.continuationActive === true || payload?.stop_hook_active === true) allow()

const lint = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts/harness/arch-lint.mjs')], {
  cwd: REPO_ROOT,
  encoding: 'utf8',
})
if (lint.status === 0) allow()

const reason = `Architecture lint failed. Fix the violations below, then run \`pnpm check\`.\n${(lint.stdout + lint.stderr).trim()}`
emit({ decision: antigravity ? 'continue' : 'block', reason })
process.exit(0)
