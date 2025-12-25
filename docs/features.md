# Features

This document lists features by area and indicates what is implemented vs planned.

## Identity & Profiles

- **Profile entity** (implemented)
- **Profile API** (implemented)
  - `GET /api/profile/me` (JWT)
  - `GET /api/profile/:id` (JWT)
  - `GET /api/profile/search` (JWT)
- **Verification level** (implemented in schema)

## InMail (Private messaging)

- **Create thread** (implemented)
  - Used to notify sellers of:
    - buy orders
    - bids
    - booking requests
    - cart checkout grouped by seller

## Marketplace

### Listings

- Search listings (implemented)
  - `GET /api/marketplace/search`
- Listing detail (implemented)
  - `GET /api/marketplace/listings/:id`
- Create listing (implemented)
  - `POST /api/marketplace/listings/create` (JWT)

### Transactions

- Buy a listing (implemented, creates a transaction stub)
  - `POST /api/marketplace/buy` (JWT)

### Auctions

- Place a bid (implemented, stub response)
  - `POST /api/marketplace/listings/:id/bid` (JWT)

### Booking

- Booking is currently handled as an **InMail request** (implemented)
  - No booking DB record yet

## Cart & Checkout

- Persisted cart store (implemented)
- Cart page `/cart` (implemented)
- Multi-item checkout (implemented)
  - Executes `POST /api/marketplace/buy` per item
  - Groups items by seller and sends a single InMail per seller

## What’s next (high impact)

- Formal booking endpoints + DB table
- Transaction lifecycle management
- Seller rating aggregation and display
- Admin/moderation for marketplace categories and fraud prevention
