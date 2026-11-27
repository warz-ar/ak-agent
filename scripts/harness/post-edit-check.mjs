#!/usr/bin/env node
// PostToolUse check: mock seed JSON must stay parseable. Claude Code gets exit 2 + stderr feedback; Antigravity gets `{}`.
import fs from 'node:fs'
import path from 'node:path'
import { REPO_ROOT, emit, isAntigravity, readStdinJson, walk } from './lib.mjs'

const payload = readStdinJson()
const errors = []
for (const file of walk(path.join(REPO_ROOT, 'mock', 'seeds'), ['.json'])) {
  try {
    JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    errors.push(`${path.relative(REPO_ROOT, file)} is not valid JSON: ${e.message}`)
  }
}

if (isAntigravity(payload)) {
  if (errors.length) process.stderr.write(`${errors.join('\n')}\n`)
  emit({})
  process.exit(0)
}
if (errors.length) {
  process.stderr.write(`${errors.join('\n')}\nRemediation: fix the JSON syntax in mock/seeds/ (run \`pnpm harness:check\`).\n`)
  process.exit(2)
}
process.exit(0)
