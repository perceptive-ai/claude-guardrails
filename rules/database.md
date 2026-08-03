---
paths:
  - "lib/prisma/**"
  - "prisma.config.ts"
  - "lib/server/**/*.{ts,tsx}"
---

# Database & ORM

## Prisma

Use **Prisma** as the default ORM. **Drizzle** is acceptable for simpler projects. Configure Prisma via `prisma.config.ts` at the project root, with the schema at `lib/prisma/schema.prisma` and migrations under `lib/prisma/migrations/`. Connect through `@prisma/adapter-pg` with `pg`.

## Schema Conventions

- **camelCase** in Prisma models, **snake_case** in the database via `@@map` / `@map`
- **UUID** primary keys always — never auto-increment
- **Soft deletes** on all models — `deleted: Boolean` + `deletedAt: DateTime?`
- **Timestamps** on all models — `createdAt` and `updatedAt`
- **Cascade deletes** on child relations where appropriate

## Database Singleton

The Prisma client is a singleton in `lib/server/models/db.ts`, default export.

## No Database Access Outside Helpers

Route Handlers and workers must never use — or even import — `db`. All database operations go through helpers in `lib/server/helpers/`.

## Helpers Own the Database Singleton

Helper functions never take `db` as a parameter. A helper that touches the database imports the singleton itself; only helpers may import it.

```typescript
// Correct
import db from '@/lib/server/models/db';

async function createUser(email: string, name: string): Promise<User> {
  return db.user.create({ data: { email, name } });
}

// Wrong — db threaded through as a parameter
async function createUser(db: PrismaClient, email: string, name: string): Promise<User> { ... }
```
