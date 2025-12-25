# API Contracts

This document captures the primary API contracts used by the web app.

## Conventions

- Base prefix: `/api`
- Auth: `Authorization: Bearer <jwt>`
- Responses commonly include `{ success: boolean, ... }`

## Profile

### Get profile by id

- **GET** `/api/profile/:id`
- **Auth**: required

Response (shape as implemented):

```json
{
  "success": true,
  "profile": {
    "id": "uuid",
    "address": "0x...",
    "displayName": "...",
    "bio": "...",
    "avatarUrl": "...",
    "coverImageUrl": "...",
    "location": "...",
    "website": "...",
    "verificationLevel": "unverified|voter|council|authority",
    "reputationScore": 0,
    "trustScore": 0.0,
    "isPublic": true,
    "createdAt": "..."
  }
}
```

## Marketplace

### Search listings

- **GET** `/api/marketplace/search`
- Query:
  - `q` (string)
  - `category` (string)
  - `listingType` (string)
  - `minPrice`, `maxPrice`
  - `lat`, `lon`, `radius`
  - `limit`

### Get listing by id

- **GET** `/api/marketplace/listings/:id`

### Buy listing

- **POST** `/api/marketplace/buy`
- **Auth**: required

Body:

```json
{
  "listingId": "uuid",
  "deliveryAddress": { "address": "string" },
  "paymentMethodId": "optional"
}
```

Response:

```json
{
  "success": true,
  "transaction": {
    "id": "string",
    "amount": 0,
    "status": "pending",
    "createdAt": "..."
  }
}
```

### Place bid

- **POST** `/api/marketplace/listings/:id/bid`
- **Auth**: required

Body:

```json
{ "amount": 123.45, "message": "optional" }
```

Response:

```json
{ "success": true, "bid": { "id": "...", "status": "pending" } }
```

## InMail

### Create thread

- **POST** `/api/inmail/threads/create`
- **Auth**: required

Used by web to notify sellers after buy/bid/book/cart checkout.

Body (as used in web):

```json
{
  "participantIds": ["sellerProfileId"],
  "subject": "...",
  "listingId": "optional listing id",
  "initialMessage": "string"
}
```
