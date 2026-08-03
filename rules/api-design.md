---
paths:
  - "app/api/**/*.{ts,tsx}"
  - "lib/server/**/*.{ts,tsx}"
---

# API Design

## Versioned REST

All APIs use versioned REST paths (e.g. `/api/v1/workflows`). Never use GraphQL or tRPC.

## Response Format

- **Success:** Resource(s) at top level — `{ workflow: Workflow }` or `{ workflows: Workflow[]; total: number }`
- **Error:** Always `{ error: string }`

## Pagination

Always use limit/offset pagination via query parameters: `?limit=50&offset=0`. Include `total` in the response.

## Real-Time

Use **Server-Sent Events (SSE)** for real-time communication. Never use WebSockets.

## Route Handler Pattern

Route Handlers validate with Zod, call helpers/middleware in independent `try/catch` blocks, and return `NextResponse`. Each middleware call is independent — no middleware calls another middleware. Route Handlers must never use or import the `db` object — all database access goes through a helper in `lib/server/helpers/`. Helpers import the `db` singleton themselves; it is never passed as an argument. On error, return via the `handleRouteError` middleware (`lib/server/middleware/handle-route-error.ts`), which produces the `{ error: string }` shape with the given status.

```typescript
export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: WorkflowPostInput;

  try {
    body = workflowPostSchema.parse(await req.json());
  } catch (error) {
    return handleRouteError(error, 'Invalid request body', 400);
  }

  let workflow;

  try {
    workflow = await createWorkflow(body.name);
  } catch (error) {
    return handleRouteError(error, 'Failed to create workflow');
  }

  return NextResponse.json({ workflow }, { status: 201 });
}
```

For nested resources, follow the guard pattern: fetch the parent, return `404` if missing, then fetch/act on the nested entity (returning `404` if it is missing) before proceeding.

## Middleware

Each middleware function lives in its own file in `lib/server/middleware/`, default export, one function. Route Handlers call middleware independently in separate `try/catch` blocks — never chain them internally.
