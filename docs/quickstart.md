# Quickstart

This quickstart brings up the full stack locally: infra + API + web.

## Prerequisites

- Node.js 20+
- npm 10+
- Docker + Docker Compose

## 1) Start infrastructure

From repo root:

```bash
docker compose up -d
```

Defaults:

- Postgres: `localhost:5433`
- Redis: `localhost:6379`
- MinIO: `localhost:9000` (console `9001`)
- Adminer: `localhost:8080`

## 2) Configure the API

Copy env example:

```bash
cp apps/api/.env.example apps/api/.env
```

Important variables:

- `API_PORT` (default `3002`)
- `POSTGRES_*` (match docker-compose)
- `JWT_SECRET` (change in production)

Run API (from `apps/api`):

```bash
npm install
npm run start:dev
```

Expected:

- API health at: `http://localhost:3002/api/health` (if implemented)

## 3) Configure the web app

Copy env example:

```bash
cp apps/web/.env.example apps/web/.env.local
```

If your Next.js app is not proxying `/api` to the backend, set:

- `NEXT_PUBLIC_API_BASE=http://localhost:3002/api`

Run web (from `apps/web`):

```bash
npm install
npm run dev
```

Open:

- `http://localhost:3000`

## 4) Sanity checks

- Marketplace browse: `/marketplace`
- Listing detail: `/marketplace/<listingId>`
- Cart: `/cart`

## Troubleshooting

- If marketplace endpoints require JWT:
  - Log in and confirm the access token is present in web storage.
  - `apiFetch(..., { auth: true })` attaches `Authorization: Bearer <token>`.
