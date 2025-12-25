# Deployment

## Overview

The system can be deployed as separate services:

- API (`apps/api`)
- Web (`apps/web`)
- Infra (Postgres, Redis, object storage)

## Environment variables

### API

See `apps/api/.env.example`.

Minimum required:

- `API_PORT`
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- `JWT_SECRET`

Optional:

- Redis: `REDIS_HOST`, `REDIS_PORT`
- S3/MinIO: `AWS_*` vars

### Web

See `apps/web/.env.example`.

- `NEXT_PUBLIC_API_BASE`
  - Production: `https://api.yourdomain.com/api`
  - Dev (same origin): `/api`

## Docker

- `.dockerignore` excludes markdown files and common build artifacts.
- Use existing compose files as starting points:
  - `docker-compose.yml`
  - `docker-compose.dev.yml`
  - `docker-compose.prod.yml`

## Production checklist

- Set `NODE_ENV=production`
- Rotate `JWT_SECRET`
- Ensure database backups
- Configure TLS termination
- Add monitoring (Sentry/metrics)

## PWA considerations

`apps/web` uses `next-pwa`. In development PWA is disabled.
