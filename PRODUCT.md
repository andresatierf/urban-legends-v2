# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

The web app (`apps/web`, TanStack Start) serves every role. A companion Expo app (`apps/mobile`) serves Players on the move; both read one shared token set (`packages/tokens/tokens.css`, ADR-0008).

## Users

Colleagues taking part in a **workplace team-building competition**. Players and Captains log Entries and claim Missions from their phones and desktops during the workday; Spectators follow Standings. Organizers, Competition managers and Reviewers are HR or event staff running the Competition from a laptop: configuring it, reviewing Entries and MissionClaims, posting Adjustments.

## Product Purpose

Organizers run **Competitions** whose rules are configuration; **Teams** record **Entries** and claim **Missions**; every point lands in one immutable **Ledger** from which **Standings** derive. Success: a Competition runs a whole season with no spreadsheet on the side, players trust the score, and reviewers clear their queue quickly.

## Positioning

Every point is traceable: Standings are derived from an append-only Ledger with Reversals and Adjustments, never edited, so any total can be broken down to the Entry, Mission or Adjustment behind it.

## Operating Context

- Players record an Entry with Evidence (photos), often right after the activity, on a phone.
- Reviewers work a queue of pending Entries and MissionClaims, approving or rejecting with Evidence beside them.
- Spectators and Players check Standings and their Team's breakdown during the day.
- Competition managers edit the Configuration and post Adjustments between rounds.

## Capabilities and Constraints

- Domain vocabulary is fixed in `CONTEXT.md`; UI copy uses its terms.
- Bilingual PT and EN; layouts must absorb Portuguese text expansion.
- Web is client-only (ADR-0010); no shared UI package, tokens are CSS only (ADR-0005); Base UI and shadcn stay as the web foundation.
- Light, dark and system themes (ADR-0008).
- Screen trees and navigation are specified in `docs/layouts/` and stand.

## Brand Commitments

- No binding prior identity: no logo, colour or typeface to preserve. The current lime/olive palette is a shadcn preset, not a brand.
- Register: **quiet but spirited**. Modern, clean, quiet; nothing extraneous. Restrained, but the accent and type may carry some character: it is a game among colleagues.
- Design principles in `docs/design/principles.md` are binding.

## Evidence on Hand

- Seeded dev data (`bun run seed`): 2025 and 2026 season fixtures with Teams, Entries, Evidence, Ledger rows, Adjustments and Missions.
- No logo, photography, testimonials or customer names exist; none may be invented.

## Product Principles

1. The score is trustworthy: every number can be explained.
2. The content carries the page; the interface recedes.
3. Logging an Entry is fast enough to do on the spot.
4. Nothing extraneous: every element earns its place.

## Accessibility & Inclusion

WCAG 2.2 AA in both themes, verified by axe in Playwright plus a manual keyboard pass. Full keyboard navigation on web; screen reader, dynamic type and 48pt touch targets on mobile. The design spec is in `docs/design/`.
