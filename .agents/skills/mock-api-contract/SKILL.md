---
name: mock-api-contract
description: Use when changing API shapes, Zod contracts, mock seeds or the mock engine, when documenting endpoints for backend collaboration, or when switching the app from the mock API to a real backend.
---

# Evolve the API contract

Contract-first: `src/contracts/*` (Zod) is the source of truth for both the frontend and the mock.

1. Edit the schema in `src/contracts/<name>.ts` (keep error messages in Chinese).
2. Update `mock/seeds/*.json` so every row still satisfies the schema; update `mock/mock-engine.ts` handlers.
3. Update `docs/api-contract.md` (method, path, query, body, response). This is what the backend team implements.
4. Adjust `src/services/*` and pages; extend tests in `src/test/`.
5. Run `pnpm check`.

## Mock vs real backend
- Mock (default): `VITE_API_MODE=mock`; `pnpm dev` serves `/api/v1/*` from `mock/seeds`, state in `mock/.runtime-db.json` (git-ignored). Reset via the header button or `POST /api/v1/mock/reset`. Try with `curl localhost:5173/api/v1/citywalk/spots`.
- Real backend: copy `.env.example` to `.env.local`, set `VITE_API_MODE=remote` and `VITE_API_BASE_URL=https://host/api/v1`. No code changes needed.
