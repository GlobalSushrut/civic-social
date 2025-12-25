# Operations

## Monitoring & Observability

Recommended baseline:

- structured logs (API)
- request logging with correlation IDs
- error monitoring (Sentry)
- DB health checks
- queue/redis health checks (if used)

## Runbooks

### API won’t start

- Verify DB is running (`docker compose ps`)
- Confirm `.env` values match compose ports (`POSTGRES_PORT=5433` default)
- Check migrations flag (`MIGRATIONS_RUN=false` by default)

### Web can’t reach API

- Set `NEXT_PUBLIC_API_BASE=http://localhost:3002/api` for local dev if not proxying.
- Confirm JWT token is present; `apiFetch(..., { auth: true })` requires it.

## Backups

- Postgres: daily automated backups + retention policy
- Object storage (MinIO/S3): lifecycle + replication for production

## Incident response (template)

- Identify scope (web only vs API vs infra)
- Stop the bleed (disable risky endpoints / rate limit)
- Preserve evidence (logs, DB snapshots)
- Mitigate and verify
- Post-mortem with action items

## Roadmap / next ops work

- CI pipeline for:
  - lint
  - typecheck
  - API unit tests
- Security scanning for dependencies
- Staging environment with seeded data
