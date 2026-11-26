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

## Checks

Husky runs `npm run lint` and `npm run typecheck` before each commit.
Run `npm run build` to verify the production build.

See [the theme guide](THEME.md) for the color tokens, conference scopes, and
development preview.
