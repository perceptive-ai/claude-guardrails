# claude-guardrails

Engineering guardrails for [Claude Code](https://code.claude.com), packaged as an installable plugin. Install it and every session gets an opinionated TypeScript/Next.js ruleset injected into context, an AST-based hook that blocks rule violations the moment a file is written, and three support agents for reviewing, planning, and exploring code.

## What gets enforced

The plugin works in three layers:

1. **Prompt rules (at session start).** The general rules in `rules/` (agent behaviour, git, project setup, DevOps, sacred rules) are injected into Claude's context in every session. Rules scoped with `paths:` frontmatter are injected only when the project has a `tsconfig.json`. Together they cover project setup, file organisation, TypeScript conventions, API design, database access, error handling, testing, UI styling, DevOps, and a set of non-negotiable "sacred rules" (one function per file, one `await` per `try/catch`, default exports, no barrel imports, explicit return types, and more).

2. **AST enforcement (on every edit).** After each `Write` or `Edit` of a `.ts`/`.tsx` file, a hook parses the result with the TypeScript compiler API and checks the mechanically-verifiable sacred rules:

   - `no-relative-imports` — use the `@/` path alias, never `../`
   - `no-barrel-files` — `index.ts` must not re-export from other files
   - `db-only-in-helpers` — only `lib/server/helpers/` may import the db singleton
   - `explicit-return-types` — every function declares its return type
   - `one-function-per-file` — files in `lib/` and `workers/` hold exactly one function
   - `default-export-required` — helpers and middleware use default exports
   - `one-await-per-try` — every awaited call gets its own `try/catch`
   - `hoist-try-variables` — variables read after a `try` are declared above it

   Violations are fed straight back to Claude, which self-corrects before moving on. The hook also formats the file with your project's Prettier if it finds one.

3. **Review agent (on demand).** A `code-reviewer` agent reviews diffs against the full ruleset plus general correctness, focusing on what the AST hook cannot catch (naming, API shape, test quality, race conditions).

Also included: a `planner` agent that produces step-by-step implementation plans following the rules, and a cheap `explorer` agent for read-only codebase searches.

## Install

In Claude Code, run:

```
/plugin marketplace add perceptive-ai/claude-guardrails
/plugin install guardrails@claude-guardrails
```

Restart Claude Code (or start a new session) and the rules are active. You can confirm with `/context` — the ruleset appears in session context — or by asking Claude to add a relative import to a TypeScript file and watching it get corrected.

## Update

```
/plugin marketplace update claude-guardrails
```

Then reinstall or restart to pick up the new version.

## Notes on the enforcement hook

- The checker resolves the `typescript` package from the edited file's own project. If the project doesn't have TypeScript installed, the check silently skips — the plugin itself has no runtime dependencies.
- Escape hatches: set `SACRED_SKIP=1` to bypass the checker entirely, or put `sacred-ignore` in the first line of a file to exempt it.
- Test files (`.test.ts`, `.spec.ts`) are exempt from the one-function-per-file and default-export rules.

## Fork and adapt

The ruleset is deliberately opinionated (Next.js, MUI, Prisma, pnpm, Vitest). To adapt it:

1. Fork this repo.
2. Edit or replace the markdown files in `rules/` — they are plain prose, injected verbatim.
3. Adjust `scripts/check-sacred-rules.mjs` if you change a mechanically-enforced rule, and update the fixtures in `scripts/fixtures/` to match.
4. Run the tests: `npm install && npm test`.
5. Install your fork: `/plugin marketplace add <your-org>/<your-fork>` then `/plugin install guardrails@<your-marketplace-name>`.

## Development

```
npm install   # dev-only: typescript for the checker tests
npm test      # runs scripts/check-sacred-rules.test.mjs against the fixtures
```

CI runs the same test suite on every push and pull request.

## License

MIT
