# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep React components responsible for rendering and accessible loading, empty, and error states. Use the shared API client and relative `/api` paths, retaining the existing Vite proxy and optional base URL override.
- Logic tier decision: Keep HTTP handling in Express routes and validation and application behavior in services. Return deliberate 4xx responses for invalid input and preserve the existing response envelopes.
- Data tier decision: Define required fields and relationships in the Mongoose models. Preserve idempotent demo seeding and unrelated records.
- Activity tracking approach: Validate the submitted fields and user and team IDs, including whether both records exist. Store the references, activity details, computed points, and occurrence time; list saved activities.
- Team management approach: Validate and create teams with their name, mascot, and members; list the stored teams and members.
- Leaderboard approach: Sum activity points by team, including teams with no activities, sort highest first, and return team names, totals, and 1-based ranks.
- Workout suggestions approach: Look up the user by email and return workouts whose focus exactly matches their goal or one of their ten most recent activity types, with goal matches first and a reason for each match. Return an empty list when nothing matches and a 4xx for an unknown user.

Implement and test the data tier first, then the activity and team services, leaderboard and suggestions, and finally the frontend. Keep authentication out of this exercise.

## Test plan

Baseline observed on 2026-12-16; rerun the relevant suite after each small change. A test may stop at its first failing assertion, so later assertions still need verification.

- Data tier: `npm run test:data --prefix octofit-tracker/backend` — 4 of 5 failed because required-field validation was missing for users, teams, activities, and workouts; the idempotent seed test passed.
- API: `npm run test:api --prefix octofit-tracker/backend` — all 4 failed: activity and team creation returned 501, leaderboard results were empty, and the workout suggestion did not match the user.
- Frontend: `npm test --prefix octofit-tracker/frontend` — all 15 failed, covering API data rendering, user-specific suggestions, and loading, empty, and error states for each capability.
- Backend build: `npm run build --prefix octofit-tracker/backend` — not yet run; run after backend changes.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — not yet run; run after frontend changes.
