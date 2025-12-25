# Architecture

## High-level

```text
+-------------------+          +------------------------+
|   apps/web        |  HTTP    |      apps/api          |
| Next.js 14 (PWA)  +--------->| NestJS (Fastify)       |
| apiFetch + JWT    |          | /api/* controllers     |
+---------+---------+          +-----------+------------+
          |                                |
          |                                | TypeORM
          |                                v
          |                        +-------------------+
          |                        | Postgres/PostGIS  |
          |                        +-------------------+
          |
          |                        +-------------------+
          +----------------------->| Redis (optional)  |
                                   +-------------------+

                                   +-------------------+
                                   | MinIO/S3 (opt)    |
                                   +-------------------+
```

## Web app

- Next.js App Router pages under `apps/web/src/app`
- API calls via `apps/web/src/lib/apiClient.ts`:
  - `apiFetch(path, { auth: true })` attaches JWT bearer token
- Marketplace UI routes:
  - `/marketplace` (search/browse)
  - `/marketplace/[id]` (detail + actions)
  - `/marketplace/[id]/buy`
  - `/marketplace/[id]/bid`
  - `/marketplace/[id]/book`
  - `/cart`

## API

- NestJS controllers under `apps/api/src/**`
- JWT guard: `JwtAuthGuard` used to protect endpoints
- Key modules relevant to marketplace flows:
  - `MarketplaceModule` (`/api/marketplace/*`)
  - `ProfileModule` (`/api/profile/*`)
  - InMail module (thread creation used by web)

## Data flow: Buy/Bid/Book

- Web performs the action (buy/bid) via marketplace endpoints
- Web then creates an InMail thread to the seller with full details
- For cart checkout:
  - Web executes buy per item
  - Groups items per seller
  - Sends 1 InMail per seller including transaction IDs

## Deployment model

- Local dev via `docker-compose.yml`
- API and web can be deployed separately; web needs `NEXT_PUBLIC_API_BASE` pointing to API origin + `/api`
