# APBA Frontend

Run `npm ci` to install dependencies and register the Husky hooks, then run
`npm run dev` to start the development server at `http://localhost:3000`.

## Project structure

| Path | Purpose |
| --- | --- |
| `.husky/` | Git hooks |
| `messages/` | English and Thai translation catalogs |
| `mocks/` | Mock API handlers and test data |
| `public/` | Static assets served from the site root |
| `src/app/` | Next.js App Router pages and layouts |
| `src/components/` | Reusable UI components |
| `src/constants/` | Shared routes, API paths, and constants |
| `src/context/` | React Context providers |
| `src/hooks/` | Reusable React hooks |
| `src/libs/` | Library and client configuration |
| `src/schemas/` | Validation schemas |
| `src/services/` | API service modules |
| `src/stores/` | Global state stores |
| `src/styles/` | Global CSS and Tailwind theme overrides |
| `src/types/` | Shared TypeScript types |
| `src/utils/` | Shared utility functions |

Use `@/` for imports from `src/`. The home page currently uses the English
catalog.

## Regular-season mock data

The v1.1 snapshot is fixed at 19 December 2026. The two completed seasons are
fictional history. The default season comes from `mocks/data/seasons.json`.
Use the server-only services directly in Server Components. Client Components
can receive filtered props or request the corresponding GET routes.

| Service in `src/services/` | GET routes | Response fields alongside snapshot metadata |
| --- | --- | --- |
| `season-service.ts` | `/api/seasons`, `/api/seasons/current`, `/api/seasons/:seasonId` | `currentSeasonId` and either `seasons` or `season` |
| `standings-service.ts` | `/api/standings` | `standings` grouped by `APL` and `ACL`, an array for one conference, or `standing` for one team |
| `game-service.ts` | `/api/games`, `/api/games/:gameId` | `games` or `game` |

Use `getSeasonOptions()` for a newest-first selector. For Standings, call
`getStandings(seasonId)` or `getTopTeams("APL", 5, seasonId)`. Preserve the
supplied ranks and join `teamId` to the team master by slug. The standings
query accepts `seasonId`, `conference` and `teamId`. Format display values
with `src/utils/standings.ts`.

For Games, `getGames(filters)` and the collection route accept `seasonId`,
`teamId` (home or away), `category` (`APL`, `ACL`, `INT`), `status` (`final`,
`scheduled`), `round`, and either `date` or inclusive `from` and `to` bounds.
Dates use the venue calendar in YYYY-MM-DD form. Results are chronological by
`tipoffAtUtc`. Convert that timestamp before grouping by a viewer's calendar.
Use the supplied status even after the snapshot date.

Invalid filters return HTTP 400. Unknown resources return HTTP 404.
Both use a JSON `error` string. The services load local JSON like the existing
team service. `team-reference.json` is used only in the integrity tests.

## Checks

Husky runs `npm run lint` and `npm run typecheck` before each commit.
Run `npm test` for Jest, including the snapshot and API contract checks.
Run `npm run build` to verify the production build.

See [the theme guide](THEME.md) for the color tokens, conference scopes, and
development preview.
