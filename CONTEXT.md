# Urban Legends v2

Competition platform: organizers run **Competitions** whose rules are configuration, **Teams** record **Entries** and claim **Missions**, and every point lands in one immutable **Ledger** from which standings derive.

## Language

### Competition and configuration

**Competition**:
A scoring competition with a scoring window, a **Registration period**, a lifecycle (`draft → registration → active → ended`) and one **Configuration**.
_Avoid_: Tournament (v1 name), Event, contest, league, season (a season names a **Preset**, not a Competition).

**Configuration**:
The reusable rules of a **Competition**, stored on it as one object: timezone, scoring **Tiers** and **Group qualification rule**, evidence bounds, **Review modes**, **Caps** and team size bounds. Editable until the Competition is `ended`, except the timezone, which is fixed once the **Registration period** opens; edits shape future approvals only and never rescore.
_Avoid_: settings, scoringConfig, format (reserve "format" for the informal notion a **Preset** captures).

**Configuration version**:
One immutable snapshot of a **Competition**'s **Configuration**, numbered per Competition from 1; every edit adds one and the Competition always holds the latest. Reverting is a new version, never a rewrite.
_Avoid_: config history entry, revision, rollback (as an operation).

**Preset**:
A developer-shipped, named **Configuration** that a new **Competition** may start from and then owns; a Competition may also start from a blank Configuration. Keyed by season (`2025`, `2026`); later changes to a Preset never reach existing Competitions.
_Avoid_: template, format.

**Tier**:
A named scoring level in a **Configuration** (today: regular, urban sports) with an individual and a group point amount. An **Entry** names exactly one Tier by key.
_Avoid_: level, category, difficulty.

**Group qualification rule**:
The per-**Competition** rule deciding whether an approved **Entry** earns group rather than individual **Tier** points: by ratio of the **Team** fulfilled, or by head count.
_Avoid_: team exercise threshold (v1), participation rate.

**Review mode**:
Per source (**Entries**, **MissionClaims**), whether approval needs a human (`manual`) or happens on submission (`auto`).

**Cap**:
A per-**Competition** limit on **Entries** counted per **Team** or per **User** within a day or ISO week, optionally restricted to group Entries; enforced at the moment a count could rise, never bypassed.
_Avoid_: rate limit, quota, maxActivitiesPerDay (v1).

**Registration period**:
The **Competition** phase in which **Teams** may be created and rosters grown; opened and closed by a **Competition manager**, with published open and close dates.
_Avoid_: sign-up window, enrolment.

### Users and identity

**User**:
A person with a Clerk identity, mirrored as one row keyed by their Clerk user id and carrying a display profile (timezone, locale). Clerk fields are read-only in the app.
_Avoid_: account, member (a **TeamMember** is a User's stint in a Team), profile (the app-owned part of a User).

**Deleted User**:
A **User** whose Clerk identity no longer exists. The row and every reference to it stay; it renders as a placeholder wherever it appears. Their live memberships, requests and grants end at deletion; their history stays.
_Avoid_: scrubbed, deactivated, removed.

### Teams and membership

**Team**:
A group of **Users** competing together in exactly one **Competition**, with one **Captain** and a **JoinPolicy**. Named uniquely within its Competition. Deleting a Team ends every live **TeamMember** stint in it, so its former members become **Spectators**; its **Ledger** rows stay.
_Avoid_: squad, group.

**TeamMember**:
A **User**'s membership of a **Team**, with a team-internal role (`captain` or `member`), a join instant and an optional leave instant. Leaving never rewrites history.
_Avoid_: participant, player record.

**Captain**:
The one **TeamMember** per **Team** who manages its roster; captaincy moves only by explicit transfer.
_Avoid_: team leader, team admin (conflicts with the **Admin** System role).

**JoinPolicy**:
A **Team** attribute (`open` or `closed`) that gates **User**-initiated **JoinRequests** only. It never conceals a Team or its roster (ADR-0003 of v1).
_Avoid_: visibility, public/private.

**JoinRequest**:
An outstanding intent for a **User** to become a **TeamMember** of a **Team**, initiated by the User (`request`) or by the Team (`invite`); one row shape, resolved by accept, reject, cancel or expiry.
_Avoid_: invitation, application, membership offer.

### Entries

**Entry**:
A scoring effort a **Team** records at an instant, declared by one **TeamMember** with a roster of one or more TeamMembers, and reviewed as one unit. "Group" is a derived notion, never a stored type.
_Avoid_: Activity (v1 name), Submission, effort.

**Participation**:
A **User**'s declared spot on an **Entry**'s roster and, once confirmed, their fulfilment record, carrying their own **Evidence**. The Entry's creator always holds the first one. Leaving the **Team** drops an unfulfilled Participation from an open Entry; a fulfilled one stays.
_Avoid_: contribution, member submission.

**Evidence**:
An item of proof of a configured kind (today: image) attached to a **Participation** or a **MissionClaim**. Replaceable while its owner is open; kept once the owner is approved or rejected.
_Avoid_: photo, attachment, proof.

**Fulfilment**:
A roster member confirming their **Participation**, with the **Evidence** the **Configuration** requires. An **Entry** becomes reviewable when every declared Participation is fulfilled.
_Avoid_: upload, submit.

### Missions

**Mission**:
A **Competition manager**-defined, Competition-wide scoring opportunity with a window, a free-text criterion, organizer-set points and a per-**Team** completion limit, open to every Team while `open`.
_Avoid_: Challenge (v1 name), Event, Bonus.

**MissionClaim**:
A **Team**'s assertion that it completed a **Mission**, initiated by a **TeamMember** (born pending) or recorded by a **Reviewer** (born approved), optionally linking the Team's **Entries** and its own **Evidence**; reviewed as one unit.
_Avoid_: submission, completion request.

**Completion**:
An approved **MissionClaim**.

### Ledger and standings

**Ledger**:
The append-only record of every point **Award** and **Reversal** in a **Competition**; the sole truth for standings. Nothing else stores points.
_Avoid_: points table, score log, team points.

**Award**:
A **Ledger** row that is not a **Reversal**, attributed to a **Team** and optionally a **User**, produced by approving an **Entry** (one per fulfilled **Participation**), approving a **MissionClaim** (one, Team-level) or an **Adjustment**. Positive, except a penalty Adjustment.

**Reversal**:
A negative **Ledger** row that undoes exactly one earlier row and is the only way points leave the Ledger. Approved scores are never edited.
_Avoid_: void, delete, revoke (as a row state), rescore.

**Adjustment**:
A **Competition manager**-authored **Award**, positive or negative, with a mandatory reason, tied to no **Entry** or **Mission**. Aimed at a **Team**, and optionally at a **User** who has been on it. Possible until the **Competition** ends; undone only by its own **Reversal**.
_Avoid_: bonus, penalty (an Adjustment may be either), correction.

**Basis**:
The snapshot of scoring inputs a **Ledger** row was computed from; written once for audit, never read for scoring.

**Live source**:
An **Entry**, **MissionClaim** or **Adjustment** whose **Ledger** rows sum to a non-zero amount.

**Standings**:
The ranked sum of the **Ledger** per **Team**, and per **User** within a Team, for a **Competition**. Always derived, never stored as truth. Teams with equal totals share a rank; deleted Teams are left out, their rows kept.
_Avoid_: leaderboard (UI term), points, rank (as a stored field).

### Notifications

**Notification**:
A per-**User** record of a domain transition that concerns them, typed by kind and rendered at read time from ids and the values of the moment. Written with the transition itself; the actor never receives their own.
_Avoid_: alert, message, push (the **Channel**, not the record).

**Channel**:
A way a **Notification** reaches a **User**. Today `inApp` (the inbox; always written) and `push` (Expo mobile push; sent when the User has a token and their preference allows).
_Avoid_: medium, transport, delivery method.

### Roles and authorization

Roles split on two axes: where they are stored, and the kind of authority they grant. **Captain** and **Player** are derived, never stored as roles.

**System role**:
A platform-wide grant stored per **User**, kept when revoked. Values: **Admin**, **Organizer**.
_Avoid_: global role, dev (removed in v2).

**Admin**:
A **System role** granting every permission platform-wide.

**Organizer**:
A **System role** whose only privilege is creating **Competitions**; becomes **Competition manager** of what they create, and nothing over Competitions they did not create.
_Avoid_: creator, host, and lowercase "organizer" for whoever runs a Competition (that is the **Competition manager** or **Reviewer**).

**Competition role**:
A grant scoped to exactly one **Competition**, at most one in force per **User** per Competition, holding the highest of a linear pair: **Competition manager** > **Reviewer**. Revoked grants are kept; a role change is a revoke plus a new grant.
_Avoid_: tournament role, scoped role.

**Competition manager**:
A **Competition role** that runs one **Competition**: edits its **Configuration**, moves its lifecycle, creates **Missions**, writes **Adjustments**, soft-deletes **Teams**, grants Reviewer and Competition manager within it, and inherits **Reviewer**.
_Avoid_: tournament manager, organizer.

**Reviewer**:
A **Competition role** that may approve or reject **Entries** and **MissionClaims** in that Competition, and record Reviewer-initiated MissionClaims, except for their own **Team**.
_Avoid_: judge, moderator.

**Player**:
A **User** with a **TeamMember** in any **Team** of a **Competition**. Derived, never stored.
_Avoid_: participant.

**Spectator**:
A signed-in **User** with no live **TeamMember** in a **Competition**. Sees what the public sees plus their own inbox and profile, and may create or join a **Team** during the **Registration period**. Derived, never stored; a **Reviewer** or **Competition manager** with no Team is a Spectator on the player surface.
_Avoid_: guest, visitor, bystander, non-member.

**Authority**:
The module that answers permission questions by composing **System role**, **Competition role** and **TeamMember** state.
_Avoid_: ACL, permissions, auth (reserved for Clerk authentication).

## Rules

### Authority composition

1. **System axis**: **Admin** grants every permission. **Organizer** grants only "create a Competition".
2. **Competition axis**, linear: **Competition manager** > **Reviewer**, scoped to one **Competition**.
3. **Team axis**: **Captain**, read from the **TeamMember**.
4. A role holder may also be a **Player**; a **Reviewer** or **Competition manager** may not review an **Entry** or **MissionClaim** of their own **Team**. **Admin** is exempt.
5. **Caps** bind everyone; no role bypasses them.

### JoinRequest rules (unchanged from v1)

1. Asymmetric rejection lockout: a rejected `request` blocks further `request`s for the same (User, Team); `invite` is not blocked.
2. Expiry after seven days in either direction.
3. Pre-accept capacity against the **Configuration**'s maximum team size.
4. Pre-accept uniqueness: one **Team** per **User** per **Competition**.
5. Cascade on accept: every other pending **JoinRequest** of that User in the Competition is cancelled.
6. (v2) Closing the **Registration period** cancels every pending JoinRequest in the Competition.
7. (v2) Deleting a **Team** cancels its pending JoinRequests; a **User** becoming a **Deleted User** cancels the pending JoinRequests to and from them. Invites they sent as **Captain** stay as the Team's intent.

### Deleted User

A **User** deletion ends what is live (their **TeamMember**, their pending **JoinRequests**, their spots on unapproved **Entries**, their **System roles** and **Competition roles**) and touches nothing approved: **Participations**, **Awards** and closed requests stay attributed to them. A departing **Captain** hands captaincy to the longest-tenured member; a solo Captain's Team disbands. Ended **Competitions** are frozen and untouched apart from role revocation.

### Ledger principle

Every point award is an immutable **Ledger** row. **Standings** derive from the Ledger. Approved **Entries** and **MissionClaims** are immutable; corrections are **Reversals** followed by re-approval. **Configuration** edits never rescore.

## Relationships

- A **Competition** has one **Configuration** and its **Configuration versions**, many **Teams**, many **Missions**, and one **Ledger**.
- A **User** has many **Notifications**, each reaching them through one or more **Channels**.
- A **Team** has many **TeamMembers**, exactly one of whom is its **Captain**; many **Entries**; many **MissionClaims**.
- An **Entry** has one **Participation** per declared roster member; each Participation belongs to one **User** and has zero or more **Evidence**.
- A **MissionClaim** belongs to one **Mission** and one **Team**, links zero or more of that Team's **Entries**, and has zero or more **Evidence**.
- A **JoinRequest** links a **User** to a **Team**; accepting it produces a **TeamMember**.
- A **User** has zero or more **System roles** and at most one **Competition role** in force per **Competition**.
- Approving an **Entry** or **MissionClaim** produces **Awards**; rejecting an approved one produces **Reversals**.

## Example dialogue

> **Dev:** "A Team's Entry was approved last week and now a Reviewer spots a fake photo. Do we edit the score?"
> **Domain expert:** "No. The Reviewer rejects it, which writes a **Reversal** for every **Award** the approval produced. If they fix it and re-approve, fresh Awards land. The **Ledger** shows plus, minus, plus."
>
> **Dev:** "This year's 'two team entries per week' rule: is that a new field on the Competition?"
> **Domain expert:** "It's a **Cap** in the **Configuration**: scope Team, window week, max two, counting group Entries only. Last year's daily limit is another Cap in the same list."
>
> **Dev:** "The organizer wants to mark 'Estreia no Urban Sports' done for a Team that brought a newcomer."
> **Domain expert:** "Which organizer? A **Reviewer** or **Competition manager** records a Reviewer-initiated **MissionClaim**, born approved, which writes one Team-level **Award**. An **Organizer** in our vocabulary only creates Competitions."
>
> **Dev:** "Someone left their Team mid-Competition. Do we drop their points?"
> **Domain expert:** "Never. Their **TeamMember** gets a leave instant, their **Participations** and **Awards** stay, and the Team's **Standings** are unchanged."
>
> **Dev:** "A Captain deleted their Clerk account. Do we remove them from the database?"
> **Domain expert:** "They become a **Deleted User**. Their stint ends, captaincy passes to the longest-tenured member, their pending requests are cancelled, and every **Award** still points at them. Everywhere they appear, they render as a placeholder."
>
> **Dev:** "The manager changed the group rule last night. Do old Entries need re-checking?"
> **Domain expert:** "No. That edit is a new **Configuration version**; every **Award** already records which version it was computed under, and nothing rescores."

## Flagged ambiguities

- "Organizer" in everyday speech means whoever runs the Competition. In this glossary that is the **Competition manager** (or **Reviewer** for review acts); **Organizer** is reserved for the System role.
- "Group" describes an approved **Entry** that met the **Group qualification rule**; it is derived from the roster at approval and is never a stored Entry type.
- Authentication (Clerk identity) and **Authority** (permission decisions) are distinct; never collapse them under "auth".
- "Push" names a **Channel**, never the **Notification** itself; a Notification exists in the inbox whether or not a push was sent.
- "Revoked" (a role grant that ended, kept as history) and "deleted" (gone from the product) are different states; a **Deleted User**'s grants are revoked, not deleted.
- An `ended` **Competition** is frozen: its **Configuration**, details and lifecycle no longer change; only **Competition role** grants still do.
- A **Competition**'s configured timezone, never the viewer's, defines what a "day" and a "week" mean: **Caps**, the **Registration period**, **Mission** windows and the scoring window are all measured in it.
