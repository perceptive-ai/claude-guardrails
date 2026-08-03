# DevOps & Deployment

## Docker

Containerise with multi-stage Docker builds (deps → build → production). Use `node:24-slim` as the base image. Copy only the standalone Next.js output into the production stage.

## Next.js Config

Always use `output: 'standalone'` for Docker deployments.

## Hosting

Hosting is project-dependent. Common options: Render.com, Fly.io, Heroku. Ask if unclear.

## Branch Strategy

Prefer a single `main` branch with feature branches. Add a `staging` branch only if the project requires a separate staging environment.

## Environment Variables

Use `.env` files locally. Document all required variables in `.env.example`.
