---
paths:
  - "lib/**/*.{ts,tsx}"
  - "app/**/*.{ts,tsx}"
---

# Error Handling

## One Await Per Try/Catch

Every `await` call must be wrapped in its own `try/catch` block. Hoist variable declarations above the block so they're accessible after.

```typescript
// Correct
let workflow: Workflow;

try {
  workflow = await db.workflow.findUniqueOrThrow({ where: { id } });
} catch (error) {
  throw new Error(`Workflow not found: ${error instanceof Error ? error.message : 'Unknown error'}`);
}

try {
  await deployWorkflow(workflow);
} catch (error) {
  throw new Error(`Deployment failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
}

// Wrong — multiple awaits in one try/catch
try {
  const workflow = await db.workflow.findUniqueOrThrow({ where: { id } });
  await deployWorkflow(workflow);
} catch (error) {
  throw new Error('Something failed');
}
```

This ensures granular error messages and lets each failure be handled independently (retry, fallback, log-and-continue).

## Error Response Format

All API errors use `{ error: string }`. Route handlers return errors through the `handleRouteError` middleware (`lib/server/middleware/handle-route-error.ts`), which handles `ZodError` and generic `Error` instances and applies the given status code (defaulting to `500`). Client services surface failures through `handleApiError` (`lib/client/helpers/handle-api-error.ts`).

## Route Handler Error Handling

In Next.js Route Handlers, each awaited call (including each middleware call) gets its own `try/catch` that returns `handleRouteError(error, 'message', status)` with the appropriate status code:

```typescript
try {
  body = createProjectInputSchema.parse(await req.json());
} catch (error) {
  return handleRouteError(error, 'Invalid request body', 400);
}
```

## Do Not

- Do not add error handling for scenarios that can't happen.
- Do not swallow errors with empty catch blocks.
