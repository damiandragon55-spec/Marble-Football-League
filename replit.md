# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── marble-football/    # Marble Football Tournament game (React + Vite, frontend-only)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Marble Football App

Frontend-only React + Vite game at `artifacts/marble-football/`. Features:

- **Four modes**: Classic (32 uniquely named/designed marbles in Round of 32 bracket), Coloured Marbles, Country Flags, UEFA Champions League
- **Two formats**: Bracket (single-elimination tournament) and Imperialism (territory conquest)
- **Physics-based gameplay**: HTML5 Canvas with Newtonian elastic collisions, goalkeeper AI
- **Match rules**: 90-second timer, golden goal on ties, automatic bracket advancement
- **Champions League two-leg format**: Rounds before the final use two legs with home/away advantage (home marbles 30% faster), aggregate scoring, and golden goal only if aggregate is tied after both legs. The final is a single neutral match.
- **Geography/World Map Imperialism**: Country Flags mode uses a 60x30 world map grid with approximate continent shapes. 48 countries are seeded at real-world geographic positions via Voronoi assignment. Teams conquer neighbors through marble football matches.
- **Grid Imperialism**: Coloured Marbles and Champions League modes use a random 10x10 grid for imperialism.
- **Auto-restart**: After the champion is crowned, a "New Tournament"/"New Game" button shuffles and starts fresh

Key files:
- `src/game/types.ts` - Type definitions (MatchState, MatchPairing with leg scores, TournamentState)
- `src/game/constants.ts` - Team definitions (MARBLE_TEAMS, COUNTRY_TEAMS, CHAMPIONS_TEAMS), physics constants
- `src/game/physics.ts` - Physics engine (collision, goalkeeper AI, wall bounce, goal detection, home advantage via speedMultiplier)
- `src/game/tournament.ts` - Tournament bracket logic (shuffle, advance, two-leg flow with recordLeg1/advanceTournament)
- `src/game/imperialism.ts` - Grid-based imperialism logic (territory conquest, turn picking, match resolution)
- `src/game/worldMapData.ts` - World map geography data (60x30 grid, continent shapes, country seed positions, Voronoi assignment)
- `src/game/flagLoader.ts` - Flag image loader (preloads from flagcdn.com CDN, draws circular clipped flags on canvas)
- `src/components/GameCanvas.tsx` - HTML5 Canvas renderer for the football field (supports circular flag images for country marbles)
- `src/components/MatchView.tsx` - Match UI (scores, timer, golden goal, leg labels, aggregate display, home indicator, frame recording for replays)
- `src/components/HighlightReel.tsx` - On-field goal replay modal (plays back recorded goal clips on canvas, sequential playback with transitions)
- `src/components/TournamentBracket.tsx` - Tournament bracket display with leg-aware buttons and aggregate scores
- `src/components/ImperialismMap.tsx` - Imperialism map display (grid and world map modes, country legend, clickable battle log with highlight reels)
- `src/components/ModeSelect.tsx` - Mode selection screen (3 modes x 2 formats)
- `src/App.tsx` - Main app: orchestrates mode selection, two-leg flow, imperialism, and tournament state

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `artifacts/marble-football` (`@workspace/marble-football`)

Marble Football Tournament game. Frontend-only React + Vite app with HTML5 Canvas physics.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`.
