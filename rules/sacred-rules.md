# Sacred Rules

These rules are absolute across every project. Never break them, never deviate, never "improve" upon them.

1. **One function per file** in all `lib/` and `workers/` directories. No exceptions.
2. **One `await` per `try/catch` block.** Every awaited call gets its own block, with variables hoisted above.
3. **Default exports** for all helpers, middleware, and components.
4. **Directory-based component structure.** Every component gets its own directory with `index.tsx` inside.
5. **No barrel imports.** Never create `index.ts` files that re-export from other files. Always import directly from the source.
6. **Use the `@/` path alias.** Never use relative imports (`../../../`).
7. **Explicit return types** on every function. No exceptions.
8. **Only helpers touch the database.** Route handlers (`app/api/**/route.ts`) and worker files (`workers/*.ts`) must never use or import the `db` object at all. Always call a helper function in `lib/server/helpers/` instead. Helpers that need the database import the singleton themselves — `db` is never passed as a function argument.
9. **Hoist variable declarations above `try/catch` blocks.** Any variable assigned inside a `try` block that is read after the block must be declared (`let x: T;`) above the block, never `const`-declared inside it.
10. **Generic helper names.** Helpers are named for the entity verb (`update-simulation.ts`), never for a specific column or state (`update-simulation-status.ts`, `update-document-parsed.ts`). One helper per entity operation, not one per field.
11. **No lookup maps on the server.** In server-side code (`lib/server/`, `lib/common/`, `workers/`, `app/api/`, `scripts/`), never keep maps of data for lookup. This covers both runtime `new Map()` instances built for keyed lookup AND module-level `Record<K, V>` / `as const` objects used as lookup tables. Query the DB for DB-backed data; for static metadata use a `switch`, inline ternary, or store the value next to the type/enum it describes. Client-side code (`components/`, `lib/client/`, page-level `app/` files) is exempt — UI metadata tables (colour palettes, status labels, etc.) are allowed there.
