---
paths:
  - "lib/**/*.{ts,tsx}"
  - "components/**/*.{ts,tsx}"
  - "app/**/*.{ts,tsx}"
---

# File & Code Organisation

## One Function Per File

Every helper function in `lib/` gets its own file with a default export. The filename matches the function name in kebab-case (e.g. `create-workflow.ts` exports `createWorkflow`). Never put multiple functions in one file. Never create utility grab-bags.

## Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Files & directories | kebab-case | `create-workflow.ts`, `lib/server/helpers/` |
| Functions | camelCase | `createWorkflow()` |
| Components | PascalCase directory, `index.tsx` inside | `components/Chat/index.tsx` |
| Interfaces & types | PascalCase | `ChatProps`, `WorkflowContextType` |
| Constants | UPPER_SNAKE_CASE | `STATUS`, `PERMISSIONS` |
| Type suffixes | `Props`, `Type`, `Request`, `Response`, `Input` | `ChatProps`, `CreditsPostInput` |

## Component Directory Structure

Every component — even small ones — gets its own directory:

```
components/Chat/
├── index.tsx          # Component (default export, 'use client' if interactive)
├── types.ts           # Props interface + owned types
├── config.ts          # Static data (optional)
├── helpers.ts         # Pure utilities (optional)
└── index.test.tsx     # Unit tests (optional)
```

Never nest redundantly (`components/Chat/Chat/index.tsx` is wrong).

## Constants & Singletons

Constants live in `models/` files using `as const`, with types derived via `typeof`. Database clients, loggers, queues and other singletons live in `lib/server/models/` (or `lib/client/models/` for client-side constants) — one singleton per file, default export.

## No Barrel Imports

Never create `index.ts` files that re-export from other files. Always import directly:

```typescript
// Correct
import createUser from '@/lib/server/helpers/create-user';

// Wrong
import { createUser } from '@/lib/server/helpers';
```
