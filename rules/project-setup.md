# Project Setup

Default stack for all new projects:

- **Framework:** Next.js with the App Router. API routes and frontend in one application.
- **Package manager:** pnpm. Never npm or yarn.
- **Language:** TypeScript with `strict: true` in `tsconfig.json`. Non-negotiable.
- **Path aliases:** Configure and use `@/*` → `./*` and `@server/*` → `./lib/server/*` in `tsconfig.json`.

## Directory Structure

```
project/
├── app/                    # Next.js App Router
│   ├── api/v1/             # Versioned API Route Handlers
│   ├── layout.tsx
│   └── page.tsx
├── components/             # React components (directory per component)
├── lib/
│   ├── server/             # Server-side code
│   │   ├── helpers/        # One function per file
│   │   ├── middleware/     # Request middleware (e.g. handle-route-error)
│   │   ├── models/         # Singletons (db, logger, queues, etc.)
│   │   └── schemas/        # Zod validation schemas
│   ├── client/             # Client-side code
│   │   ├── helpers/        # One function per file
│   │   ├── models/         # Shared client constants/config
│   │   └── services/       # Typed API client wrappers (per-action files)
│   └── prisma/             # Prisma schema + migrations
│       └── schema.prisma
├── workers/                # BullMQ worker entrypoints (when present)
├── tests/                  # Integration/e2e tests
├── scripts/                # CLI tools, cron jobs
├── docs/
├── public/
├── Dockerfile
├── prisma.config.ts        # Prisma config (points at lib/prisma/schema.prisma)
├── tsconfig.json
├── eslint.config.mjs
└── vitest.config.ts
```

Use `lib/server` and `lib/client` — not `lib/api`. There is no shared `lib/common` directory; code shared between client and server lives in the layer that owns it.

Never put files in the wrong directory. Never create a shared root-level `types/` directory — types live next to their consumers.
