# AdonisJS Starter Kit

Full-stack, opinionated starter kit that brings together **AdonisJS 7** and **TanStack Start** (SSR) in a monorepo, with **jk-ui** components and **Tuyau** for type-safe API calls.

## What's inside?

- **AdonisJS 7** (`apps/api`) — backend
- **TanStack Start + React 19** (`apps/app`) — frontend with SSR
- **Tuyau** — type-safe API calls (`@tuyau/react-query` for React Query integration)
- **jk-ui** components — React-Aria-based primitives vendored into `packages/ui`
- **Tailwind CSS v4**
- PostgreSQL 18
- Turborepo + pnpm workspace
- oxlint + oxfmt

## Project structure

```
apps/
  api/          # AdonisJS backend
  app/          # TanStack Start frontend (SSR)
packages/
  ui/           # jk-ui components + theme tokens (@acme/ui)
  shared/       # shared types/utils (@acme/shared)
```

The frontend consumes the UI package through subpath imports:

```ts
import { Button } from '@acme/ui/jk/button'
import '@acme/ui/styles/globals.css'
```

## Getting started

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Start the database:
   ```bash
   docker compose up -d
   ```
3. Generate the Tuyau client and run migrations:
   ```bash
   cd apps/api
   node ace tuyau:generate
   node ace migration:run
   ```
4. Start the dev servers:
   ```bash
   pnpm dev
   ```

The API runs at `http://localhost:3333` and the frontend at `http://localhost:5173`.

## Adding jk-ui components

jk-ui is configured inside `packages/ui` (see `packages/ui/components.json`). To add a component from the official jk-ui registry, run from the package directory:

```bash
cd packages/ui
npx shadcn@latest add @jk-ui/<name>
```

For the list of available components and blocks, see https://jk-ui.unoforge.com.

## Useful scripts

- `pnpm dev` — start everything in dev mode
- `pnpm build` — build both front and back
- `pnpm typecheck` — type-check the whole project
- `pnpm lint` — lint the whole project
- `pnpm format` — format code with oxfmt

---

MIT License