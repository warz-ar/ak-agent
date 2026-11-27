# Architecture

```
src/contracts/        Zod schemas, inferred types, label maps. Imports: zod only.
src/services/         http-client (fetch + envelope unwrap, VITE_API_MODE) + one service per resource.
src/components/shared SchemaDataTable · SchemaDrawerForm · ResourceCrudPage (generic, domain-free).
src/features/         Pages + layout; configure shared components with columns/fields/filters.
mock/                 mock-engine (pure router), seeds/*.json, vite-mock-plugin (dev/preview server).
src/test/             setup.ts stubs fetch → in-memory mock router; flow tests.
scripts/harness/      guard/post-edit/stop hooks, arch-lint, verify-harness.
```

## Dependency rules (enforced by `pnpm arch:lint`)
1. `src/**` never imports `mock/` (only `src/test/` does).
2. `contracts` → only `zod` / other contracts.
3. `components/shared` → no `features`, no `services`.
4. `services` → no `features`, no `components`.
5. `CitywalkPage` and `SummerCampPage` must be built on `ResourceCrudPage`.

## Data flow
`Page config → ResourceCrudPage → react-query → service → fetch /api/v1 → (Vite mock plugin | real backend)`.
Forms validate with the Zod schema on submit and map issues onto fields.

## Mock persistence
The Vite plugin keeps state in `mock/.runtime-db.json` (git-ignored; seeded from `mock/seeds`). Tests use an in-memory store reset before each test.
