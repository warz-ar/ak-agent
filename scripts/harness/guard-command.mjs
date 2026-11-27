#!/usr/bin/env node
// PreToolUse guard for shell commands. Works for Antigravity (JSON decision on stdout) and Claude Code (exit 2 + stderr).
import { emit, isAntigravity, readStdinJson } from './lib.mjs'

const DANGEROUS = [
  [/\brm\s+-[a-zA-Z]*(rf|fr)[a-zA-Z]*\s+(\/|~|\$HOME)(\s|\/?$)/, 'recursive delete of / or the home directory'],
  [/\bgit\s+push\b.*(\s--force\b|\s-f\b)/, 'force push (use a normal push, or ask the user)'],
  [/\bgit\s+reset\s+--hard\b/, 'git reset --hard discards uncommitted work'],
  [/(>|\btee\b|\bsed\s+-i)[^\n]*\.git\/config/, 'direct edits to .git/config (use `git config`/`git remote`)'],
]

export function evaluate(command) {
  for (const [re, reason] of DANGEROUS) if (re.test(command)) return reason
  return null
}

const payload = readStdinJson()
const command = payload?.toolCall?.args?.CommandLine ?? payload?.tool_input?.command ?? ''
const blocked = evaluate(String(command))

if (isAntigravity(payload)) {
  // "ask" (not "allow") on safe commands: defer to the user's normal approval policy instead of auto-approving.
  emit(blocked ? { decision: 'deny', reason: `Blocked by harness: ${blocked}` } : { decision: 'ask', reason: 'No harness objection.' })
  process.exit(0)
}
if (blocked) {
  process.stderr.write(`Blocked by harness: ${blocked}\n`)
  process.exit(2)
}
process.exit(0)
