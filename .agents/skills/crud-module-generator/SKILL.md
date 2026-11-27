---
name: crud-module-generator
description: Use when adding or changing a CRUD admin module (new resource list/create/edit/delete page) in this repo. Walks through contract, seed, mock route, service, page config, route, and tests using the shared ResourceCrudPage.
---

# Add a CRUD module

Reuse `ResourceCrudPage` + `SchemaDataTable` + `SchemaDrawerForm`; never hand-roll Table/Drawer/Form.

1. **Contract** — `src/contracts/<name>.ts`: `<Name>InputSchema` (Zod, Chinese error messages), `<Name>Schema = InputSchema.extend({ id, updated_at })`, label maps, `<Name>ListQuery`. Import only `zod`.
2. **Seed + mock** — `mock/seeds/<name>.json` (6–10 realistic rows, unique ids); add list/create/update/delete routes to `mock/mock-engine.ts` (extend `MockDb`, `createSeedDb`); keep envelope `{ code, message, data }`.
3. **Service** — `src/services/<name>-service.ts` with `list/create/update/remove` using `request()` from `http-client.ts`.
4. **Page** — `src/features/<Name>Page.tsx`: configure `<ResourceCrudPage>` with `columns`, `filters`, `fields` (types: text, textarea, number, select, switch, tags, price-rules), `schema`, optional `rowActions`/`expandable`. Add route in `src/App.tsx` and menu item in `SaasLayout.tsx`.
5. **Docs/tests** — document endpoints in `docs/api-contract.md`; add a flow test to `src/test/crud-flows.test.tsx` (list, create, edit, delete).

Verify: `pnpm check` must pass (arch-lint requires CRUD pages in `src/features` to import `ResourceCrudPage` only for the two built-in modules; new modules follow the same pattern).
