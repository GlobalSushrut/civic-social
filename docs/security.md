# Security

## Authentication

- JWT bearer tokens
- API endpoints use `JwtAuthGuard` for protected routes.

## Authorization

- Current pattern:
  - read endpoints may be public (depending on controller)
  - sensitive endpoints require JWT

Recommended policy:

- Require JWT for:
  - creating listings
  - buying
  - bidding
  - creating InMail threads
  - profile read endpoints (already guarded)

## Input validation

- Use DTOs + validation where applicable.
- Ensure marketplace buy/bid endpoints validate:
  - listing existence
  - min bid amount
  - listing status
  - ownership rules

## Secrets management

- Never commit real values for:
  - `JWT_SECRET`
  - Stripe keys
  - SMTP creds
  - AWS/MinIO keys

Use environment variables (see `apps/api/.env.example`).

## Operational hardening (recommended)

- Rate limit auth endpoints
- Add auditing for:
  - failed login attempts
  - high-frequency bids
  - repeated order attempts
- Use HTTPS in production
- Enable CORS policy appropriate to deployment

## Data privacy

- Profile search is limited to public profiles (`isPublic=true`).
- Consider adding redaction rules for profile fields in marketplace contexts.
