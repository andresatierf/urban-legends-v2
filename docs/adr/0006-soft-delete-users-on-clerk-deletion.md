---
status: accepted
---

# Users are soft-deleted on Clerk deletion; every reference to them survives

v1 hard-deleted the `users` row on Clerk's `user.deleted` webhook, and Clerk's own documentation offers "delete the user from your database" before "add a `deleted: true` flag", so deletion-on-webhook looks like the obvious path. v2 instead sets `deletedAt` on the row and keeps it forever: every `userId`, `createdBy`, `reviewedBy`, `deletedBy` and `actorId` in the schema relies on the row existing, ledger rows stay attributed to the person who earned them, and Team totals never move. A **Deleted User** renders as a fixed placeholder wherever it appears, keyed on `deletedAt`. Blanking the mirrored profile fields (email, names, image, timezone, locale) is a decided follow-up, not part of the first handler; the schema is identical either way because those fields are optional.

Decided in [User identity, sync and deletion](https://github.com/andresatierf/urban-legends-v2/issues/14) on the findings of [Research: Clerk and Convex identity sync guidance](https://github.com/andresatierf/urban-legends-v2/issues/13); the cascade below in [User deletion cascade](https://github.com/andresatierf/urban-legends-v2/issues/21).

## Considered options

- **Hard delete** (v1): leaves dangling ids in every table, or forces a cascade that rewrites approved Entries and the Ledger, which ADR-0001 forbids.
- **Scrub immediately**: the same schema, but the first handler would carry a bulk field-blanking path before any season has asked for it; phasing it keeps the webhook handler to one field write.
- **Hashed email for re-linking**: nothing in v2 re-links a returning person; a Clerk re-signup is a new identity and a new row.

## Consequences

Deleting a User is a domain transition, not a row removal, so the same mutation that sets `deletedAt` ends everything live and touches nothing approved:

- The cascade runs once, on the `deletedAt` absent → set transition; retries are no-ops. An unknown Clerk id inserts a tombstone row so a reordered `user.created` or lazy upsert cannot resurrect a dead identity, and sync never un-soft-deletes.
- Existing transitions are reused with the actor absent: the live TeamMember gets `leftAt`; captaincy passes to the longest-tenured live member, or a solo Captain's Team is soft-deleted; pending JoinRequests to and from them are cancelled with `resolutionReason: "userDeleted"` (invites they sent as Captain stay); their Participations on `incomplete`/`pending` Entries are dropped with their Evidence and storage objects; their `pendingUploads` are purged; every live System role and Competition role is revoked with `revokedBy` absent.
- Roster, Entry and JoinRequest parts are skipped in `ended` Competitions; role revocation runs in every status.
- Approved Participations, Awards, closed JoinRequests and pending MissionClaims stay untouched. Evidence on approved Participations and MissionClaims is kept until the phased scrub decides its fate.
- The push token and the push component's delivery log for the User are removed and their notification preferences deleted; their inbox rows stay pending a retention decision.
- A general rule fell out of it: soft-deleting a Team, by whoever, cancels that Team's pending JoinRequests with `resolutionReason: "teamDeleted"`.
