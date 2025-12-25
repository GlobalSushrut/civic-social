# Civic Social

A full-stack social platform with verified identity, group-centric communities, private messaging (InMail), and a marketplace (buy/bid/book + cart + seller notification).

This repository is a monorepo containing:

- `apps/api` — NestJS API (Fastify) + TypeORM (Postgres/PostGIS) + Redis + optional S3-compatible storage.
- `apps/web` — Next.js 14 web app (PWA-enabled) consuming the API with JWT auth.
- `docker-compose.yml` — local infra (Postgres/PostGIS, Redis, MinIO, Adminer).

## Quick links

- Docs:
  - `docs/abstract.md`
  - `docs/vision.md`
  - `docs/quickstart.md`
  - `docs/features.md`
  - `docs/business.md`
  - `docs/architecture.md`
  - `docs/api-contracts.md`
  - `docs/data-model.md`
  - `docs/security.md`
  - `docs/deployment.md`
  - `docs/operations.md`

## Local development (recommended)

### Prerequisites

- Node.js 20+
- npm 10+
- Docker + Docker Compose

### 1) Start infrastructure

From repo root:

```bash
docker compose up -d
```

This starts:

- Postgres/PostGIS (default host port `5433`)
- Redis (default host port `6379`)
- MinIO (default host port `9000`, console `9001`)
- Adminer (default host port `8080`)

### 2) Configure env vars

API:

- Copy `apps/api/.env.example` to `apps/api/.env` and edit values as needed.

Web:

- Copy `apps/web/.env.example` to `apps/web/.env.local`

By default the web app uses `NEXT_PUBLIC_API_BASE=/api` (same-origin). In dev you may want to point it directly at the API, e.g. `http://localhost:3002/api`.

### 3) Run the API

```bash
npm install
npm run start:dev
```

Run from `apps/api`.

Default: `http://localhost:3002/api`

### 4) Run the web app

```bash
npm install
npm run dev
```

Run from `apps/web`.

Default: `http://localhost:3000`

## Repository layout

```text
.
├─ apps/
│  ├─ api/                 # NestJS API
│  └─ web/                 # Next.js web app
├─ docker/                 # infra init scripts
├─ docs/                   # canonical documentation set (this is the one you should update)
├─ internal_docs/          # archived/old docs (not part of the canonical doc set)
└─ docker-compose.yml
```

## Conventions

- **API prefix**: endpoints are served under `/api/...`.
- **Auth**: JWT bearer tokens.
- **Web API client**: `apps/web/src/lib/apiClient.ts` (`apiFetch`) supports `auth: true` to attach the bearer token.

## Notes

- Markdown files are excluded from Docker build context via `.dockerignore`. Docs live in the repo for development, but are not shipped into container images by default.
