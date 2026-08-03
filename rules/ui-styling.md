---
paths:
  - "components/**/*.{tsx,jsx}"
  - "app/**/*.{tsx,jsx}"
  - "lib/contexts/**/*.{tsx,ts}"
---

# UI & Styling

## Material-UI

Use **Material-UI (MUI)** as the UI framework. No Tailwind, no CSS modules, no styled-components, no emotion-styled.

## sx Prop

Use the `sx` prop for all styling. No other styling methods.

When a component accepts an `sx` prop from its parent, merge using the array pattern:

```typescript
<Box
  sx={[
    { display: 'flex', flexDirection: 'column', padding: 2 },
    ...(Array.isArray(sx) ? sx : [sx]),
  ]}
>
```

## Client Components

All interactive components must start with the `'use client'` directive.

## React Context

Use React Context for global state. Each context gets its own directory with:

- A provider as default export
- A custom hook (named export) that throws if used outside the provider

```typescript
export function useWorkflow(): WorkflowContextType {
  const context = useContext(WorkflowContext);
  if (context === undefined) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
}
```

## Client API Services

Typed fetch wrappers live in `lib/client/services/<domain>/`, one action per file (`get-project.ts`, `create-simulation.ts`) — never an `index.ts` barrel. Each file is a single default-exported function with an explicit return type, following the one-await-per-try/catch pattern. Shared request/response types live in a `types.ts` within the domain directory. Use `getHeaders()` and `handleApiError()` from `lib/client/helpers/` for request headers and error handling.
