# API contract (v1)

Base path `/api/v1`. All responses: `{ "code": 0, "message": "ok", "data": ... }`; errors use `code` = HTTP status (400/404) and `data: null`.
Schemas live in `src/contracts/*.ts` (Zod) — those are authoritative.

Pagination query: `page` (default 1), `pageSize` (default 10). List `data`: `{ items, total, page, pageSize }`.

## Citywalk spots — `CitywalkSpot`
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/citywalk/spots` | query: `keyword` (name/city_name/landmark/address), `country_code`, `item_type`, `status`, `approval_status`, `page`, `pageSize` |
| POST | `/citywalk/spots` | body `CitywalkSpotInput` → `CitywalkSpot` |
| PUT | `/citywalk/spots/:id` | body `CitywalkSpotInput` |
| PATCH | `/citywalk/spots/:id/approve` | sets `approval_status=approved`, `verified=true`, `status=active` |
| DELETE | `/citywalk/spots/:id` | |

Fields: `id, item_type(studystudio|bookstore|museum|starshop), country_code(CN|AE|TH|LK|CA|US), city_code, city_name, name, landmark, address, business_time, wxphone, coord, slug, verified, approval_status(approved|pending|rejected), status(active|disabled), updated_at`.

## Summer camps — `SummerCamp`
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/summer-camps` | query: `keyword` (title/corp/addr), `action_state` (`active`\|`ended`\|`all`), `page`, `pageSize` |
| POST | `/summer-camps` | body `SummerCampInput` |
| PUT | `/summer-camps/:id` | body `SummerCampInput` (groups/participants preserved) |
| PATCH | `/summer-camps/:id/state` | toggles `action_state` |
| DELETE | `/summer-camps/:id` | |

Fields: `id, action_title, action_corp, corp_phone, action_addr, action_duration_time, action_count_type, action_total_members, action_allow_old_join, action_state(true=进行中), action_areas[], action_classes[], action_rules[{count,price}], participant_count, new_member_count, groups[{id,leader_name,phone_tail,joined_count,max_count}], updated_at`.

## Misc
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/dashboard/summary` | `{ citywalkTotal, citywalkPending, campActive, campParticipants }` |
| POST | `/mock/reset` | mock only: restore `mock/seeds` |

## Collaboration
Frontend works against the mock (`VITE_API_MODE=mock`). Backend implements this document; to integrate set `VITE_API_MODE=remote` and `VITE_API_BASE_URL` in `.env.local`. Contract changes: update `src/contracts`, seeds, mock engine, this file, tests (see `.agents/skills/mock-api-contract`).
