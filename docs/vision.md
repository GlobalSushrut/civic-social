# Vision

## Mission

Create a community-first social platform where trust is measurable, identity is verifiable, and high-stakes interactions (coordination, commerce, reputation) happen with accountability.

## Product principles

- **Trust is a system property**
  - Trust signals should be derived from verifiable actions (confirmations, disputes, verification level, transaction history).
- **Communication is a first-class artifact**
  - Buyer/seller and requester/provider communication is captured via InMail so that actions are explainable.
- **Group-centric by default**
  - Community context and moderation should be explicit, not implicit.
- **Privacy with clarity**
  - Authentication is required where appropriate; endpoints should be guardable with JWT and still provide good UX.
- **Pragmatic rollout**
  - Start with reliable core flows; expand into payments, escrow, and advanced reputation once core is stable.

## What success looks like

- Users can safely coordinate and transact:
  - browse listings
  - buy/bid/book
  - checkout with a cart
  - sellers receive complete order/request details in InMail
- Community trust is legible:
  - profiles have verification levels
  - reputation and trust scores are visible where it matters

## Roadmap at a glance

- **Now**: marketplace + inmail notifications + cart/checkout UX
- **Next**:
  - formal booking records (DB + API)
  - transaction lifecycle (pending → paid → shipped/complete)
  - stronger seller display (ratings/metrics) and moderation tools
- **Later**:
  - payments/escrow
  - dispute workflows and reputation kernel integration
  - enterprise deployment hardening
