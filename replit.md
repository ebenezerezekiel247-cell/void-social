# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Anonymous social media app called "Void" — X/Twitter-style UI with iOS 26 glass effects.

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
- **Frontend**: React + Vite, Tailwind v4, Framer Motion, wouter

## App: Void (Anonymous Social)

- **Frontend**: `artifacts/anon-social` — served at `/`
- **Backend**: `artifacts/api-server` — served at `/api`
- **DB schema**: `lib/db/src/schema/` (posts, comments)

### Features
- Anonymous post + comment (text and photos)
- Ghost handles auto-generated (e.g. `ghost_4f2a`)
- Like posts and comments
- Image upload via `/api/media/upload`
- Trending posts feed
- Explore/stats dashboard (postsToday, likesToday, totalPosts, totalComments)
- X/Twitter 3-column layout with iOS 26 glass panels (backdrop-blur, frosted borders)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Notes

- `lib/api-zod/src/index.ts` must only export from `./generated/api` (not `./generated/types`) — orval regenerates this file with stale exports, fix after each codegen run
- `lib/api-zod/tsconfig.json` has `"lib": ["esnext", "dom"]` for File/Blob type support
- Dark mode forced via `class="dark"` on `<html>` in `index.html`
- `@apply dark` is invalid in Tailwind v4 — use the html class attribute instead

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
