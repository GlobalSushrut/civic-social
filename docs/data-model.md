# Data Model

This document describes the core entities relevant to the current marketplace + profile flows.

## Profile

- Stored in `profile` table
- Key fields:
  - `id` (uuid)
  - `profileAddress` (unique)
  - `displayName`, `bio`, `avatarUrl`, `coverImageUrl`
  - `verificationLevel` (`unverified|voter|council|authority`)
  - `reputationScore` (int)
  - `trustScore` (decimal)
  - `isPublic` (boolean)

## MarketplaceListing

- Stored in `marketplace_listing` table
- Key fields:
  - `id` (uuid)
  - `profileId` (seller profile id)
  - `title`, `description`
  - `listingType` (product/service/rental/job/event...)
  - `category`
  - `pricingType` (fixed/auction)
  - `price` (for fixed)
  - `startingBid` (for auction)
  - `images` (array)
  - `status` (active/inactive/etc)
  - `location` (PostGIS)

## MarketplaceTransaction (current)

- Currently created as a stub response in service.
- Represents the initial purchase intent.
- Planned expansion:
  - payment state
  - shipping / fulfillment
  - disputes

## InMailThread / Messages

- Used as the system-of-record for coordination and notifications.
- The marketplace flows create a thread (or thread message) containing:
  - listing id
  - transaction/bid details
  - delivery address or booking request

## Planned additions

- Booking entity
  - start/end, duration
  - pricing
  - status lifecycle
  - links to InMail thread
