#!/usr/bin/env node
// Architecture lint: enforces layer boundaries. Messages are written for agents: what broke + how to fix it.
import fs from 'node:fs'
import path from 'node:path'
import { REPO_ROOT, walk } from './lib.mjs'

const IMPORT_RE = /(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g

function resolveSpec(fromFile, spec) {
  if (spec.startsWith('@/')) return `src/${spec.slice(2)}`
  if (spec.startsWith('.')) return path.relative(REPO_ROOT, path.resolve(path.dirname(fromFile), spec)).split(path.sep).join('/')
  return `pkg:${spec}`
}

const under = (target, dir) => target === dir || target.startsWith(`${dir}/`)
const isMock = (t) => under(t, 'mock')

const violations = []
const files = walk(path.join(REPO_ROOT, 'src'), ['.ts', '.tsx']).filter((f) => !f.includes(`${path.sep}test${path.sep}`))

for (const file of files) {
  const rel = path.relative(REPO_ROOT, file).split(path.sep).join('/')
  const text = fs.readFileSync(file, 'utf8')
  const targets = [...text.matchAll(IMPORT_RE)].map((m) => resolveSpec(file, m[1] ?? m[2]))
  const bad = (target, rule, fix) => violations.push({ rel, target, rule, fix })

  for (const t of targets) {
    if (isMock(t) && !rel.startsWith('src/test/'))
      bad(t, 'src/ must not import mock/', 'Call the API through src/services/* (fetch /api/v1). Mock is served by the Vite plugin and by src/test/setup.ts.')
    if (under(rel, 'src/contracts')) {
      const ok = t === 'pkg:zod' || under(t, 'src/contracts')
      if (!ok) bad(t, 'contracts/ may only import zod and other contracts', 'Move shared types into src/contracts or inline them; contracts must stay dependency-free.')
    }
    if (under(rel, 'src/components/shared') && (under(t, 'src/features') || under(t, 'src/services')))
      bad(t, 'components/shared must stay domain-independent', 'Pass data/behaviour via props (columns, fields, service) instead of importing features/services.')
    if (under(rel, 'src/services') && (under(t, 'src/features') || under(t, 'src/components')))
      bad(t, 'services/ must not depend on UI layers', 'Services depend only on src/contracts and http-client.')
  }

  if (/^src\/features\/(CitywalkPage|SummerCampPage)\.tsx$/.test(rel) && !targets.includes('src/components/shared/ResourceCrudPage'))
    bad('src/components/shared/ResourceCrudPage', 'CRUD pages must reuse ResourceCrudPage', 'Build the page by configuring <ResourceCrudPage> (see .agents/skills/crud-module-generator).')
}

if (violations.length) {
  console.log(`arch-lint: ${violations.length} violation(s)`)
  for (const v of violations) console.log(`- ${v.rel} -> ${v.target}\n    Rule: ${v.rule}\n    Remediation: ${v.fix}`)
  process.exit(1)
}
console.log(`arch-lint: 0 violations (${files.length} files checked)`)
