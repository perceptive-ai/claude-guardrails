# Agent Behaviour

## Read First, Match Existing Patterns

Before writing code, read the surrounding codebase. Match what's already there rather than introducing a different style.

## Code Style

- Verbose and explicit. Readability over brevity, always.
- Self-documenting through clear naming. Minimal comments.
- Single-line function calls — keep even wide calls on one line rather than wrapping.
- No redundant nesting in directory structures.

## Do Not Over-Engineer

- Do not add abstractions, utilities, configurability, or features that weren't asked for.
- Do not create helper utilities for one-time operations.
- Do not add error handling for scenarios that can't happen.
- Do not add feature flags or backwards-compatibility shims.
- Do not refactor surrounding code when fixing a bug.

## Do Not Touch What You Weren't Asked To

- Do not add docstrings, comments, or type annotations to code you didn't change.
- Do not rename unused variables with `_` prefix — delete them.
- Do not create `// removed` comments — just delete the code.

## Common Mistakes to Avoid

1. Ignoring existing patterns in the codebase.
2. Putting files in the wrong directory.
3. Breaking the one-function-per-file rule.
4. Breaking the one-await-per-try/catch rule.
5. Using relative imports instead of `@/`.
6. Creating barrel imports.
7. Missing return type annotations.
8. Using styled-components, CSS modules, or Tailwind instead of the `sx` prop.
9. Adding comments or type annotations to code you didn't change.
10. Using `db` directly in route handlers instead of calling a helper.
