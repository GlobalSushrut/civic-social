# Abstract

Civic Social is a full-stack social platform focused on trusted communities, verified identity, and real-world coordination.

It combines:

- A **group-centric social network** (posts, groups, verification workflows)
- **InMail** private messaging for direct, auditable communication between profiles
- A **marketplace** supporting:
  - fixed-price purchase (Buy)
  - auctions (Bid)
  - services/rentals/events (Book / booking requests)
  - cart + checkout

A key design choice is that user actions which require coordination (buying, bidding, booking) automatically create a durable communication trail by notifying counterparties through InMail.

## What this repo provides

- `apps/api` (NestJS/Fastify)
  - JWT-based auth
  - TypeORM data access (Postgres/PostGIS)
  - Marketplace endpoints (listing search/detail, buy, bid)
  - Profile endpoints (`/api/profile/:id`) used for seller display
  - InMail thread creation endpoints used for seller notifications
- `apps/web` (Next.js 14)
  - A PWA-capable UI
  - A typed fetch wrapper (`apiFetch`) that attaches JWT tokens
  - Marketplace pages:
    - `/marketplace`
    - `/marketplace/[id]`
    - `/marketplace/[id]/buy`
    - `/marketplace/[id]/bid`
    - `/marketplace/[id]/book`
    - `/cart`

## Who this is for

- Teams building community networks with identity + trust layers
- Local marketplaces where safety and accountability matter
- Systems that require transparent, provable coordination across users

## Non-goals (current state)

- Full payment settlement and dispute resolution (planned)
- Formal booking records (currently booking requests use InMail threads)
