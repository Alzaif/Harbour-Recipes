# Harbour Gym MVP

**Scope:** Per-user workout routines, weight + reps logging, last-set display, and one-tap “Lifted this again”.

## Data model

| Entity | Notes |
|--------|--------|
| `users` | Upserted from gateway headers |
| `routines` | Named program per user (`sort_order`) |
| `exercises` | Line items in a routine |
| `workout_sessions` | Optional visit grouping |
| `set_logs` | `weight_kg`, `reps`, `source` (`manual` \| `repeat`) |

Weights are stored in **kg**; the UI can display kg or lb.

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/routines` | List routines |
| POST | `/api/routines` | Create routine |
| GET | `/api/routines/:id` | Routine + exercises + `lastSet` |
| PATCH/DELETE | `/api/routines/:id` | Update / delete |
| POST | `/api/routines/:id/exercises` | Add exercise |
| POST | `/api/routines/:id/sessions` | Start session |
| POST | `/api/exercises/:id/sets` | Log sets |
| POST | `/api/exercises/:id/repeat` | Clone last set |
| GET | `/api/exercises/:id/history` | History (Phase 2 charts) |

## Auth

- Scope: `app:gym`
- Host: `gym.harbour.local`
- ForwardAuth + gateway headers (same as notes/docs)

## Phase 2 (deferred)

- Progression charts and `GET /api/exercises/:id/stats`
- PR badges, weekly volume
