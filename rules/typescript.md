---
paths:
  - "**/*.{ts,tsx}"
---

# TypeScript

## Strict Mode

`strict: true` in `tsconfig.json`. Non-negotiable.

## Explicit Return Types

Every function must have an explicit return type annotation. No exceptions.

```typescript
// Correct
async function createUser(email: string, name: string): Promise<User> { ... }
function formatDate(date: Date): string { ... }
function Chat({ messages }: ChatProps): React.ReactElement { ... }

// Wrong — missing return types
async function createUser(email: string, name: string) { ... }
```

## Type Location

Types live next to their consumers (`components/Chat/types.ts`, `lib/client/services/workflows/types.ts`). Never create a shared root-level `types/` directory.

## Zod for Validation

Use **Zod** for runtime validation at API boundaries. Infer TypeScript types with `z.infer<>`. No other validation libraries.

## What NOT to Do

- Do not rename unused variables with `_` prefix — delete them.
- Do not add type annotations or docstrings to code you didn't change.
- Do not create `// removed` comments — just delete the code.
