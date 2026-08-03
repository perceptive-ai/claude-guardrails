---
paths:
  - "**/*.test.{ts,tsx}"
  - "tests/**/*.{ts,tsx}"
  - "vitest.config.ts"
  - "vitest.setup.ts"
---

# Testing

## Framework

Always use **Vitest**. Never Jest. Use `jsdom` environment for component tests, `node` for API tests.

## Test Location

- **Unit tests:** co-located next to source files (`index.test.tsx`, `create-user.test.ts`) — including route handler unit tests (`app/api/v1/users/route.test.ts`), which run in the `node` environment
- **Integration/e2e tests:** a separate `tests/` directory at the project root — reserved for tests that exercise real infrastructure (database, HTTP), never fully-mocked unit tests

## Coverage

Tests must cover happy paths, edge cases, and error cases. Aim for **80%+ coverage**.

## Mocking

Mock the database by default. Use a real database only for critical integration tests. Provide factory functions in `tests/helpers.ts` for creating test data with sensible defaults and override support:

```typescript
export function createTestUser(overrides?: Partial<User>): User {
  return {
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
    deleted: false,
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}
```

## Test Structure

Use the Arrange / Act / Assert pattern. Top-level `vi.mock()` calls sit after imports. Clear mocks in `beforeEach` with `vi.clearAllMocks()`.
