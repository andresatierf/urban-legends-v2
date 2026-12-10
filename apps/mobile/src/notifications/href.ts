import type { Href } from "expo-router";

/** Where a notification lands, and the Competition to select first when it has one. */
export type NotificationDestination = { competitionId?: string; href: Href };

const INBOX: NotificationDestination = { href: "/inbox" };

/**
 * A notification's destination, per docs/layouts/mobile.md §5. The input is flat
 * so the Inbox row (`{ ...event, competitionId }`) and a push's `data`
 * (`{ kind, notificationId, competitionId?, ...ids }`) share it. Anything it
 * cannot place, or place without its Competition, falls back to the Inbox.
 */
export function notificationHref(
  target: Readonly<Record<string, unknown>>,
): NotificationDestination {
  const { competitionId } = target;
  if (typeof competitionId !== "string") return INBOX;
  const href = HREFS.get(target.kind)?.(target);
  return href === undefined ? INBOX : { competitionId, href };
}

type Target = Readonly<Record<string, unknown>>;

// A fixed destination, whatever else the payload carries.
const always = (href: Href) => () => href;

// A destination built from an id the payload must carry; none when it is missing or not a string.
const withId = (field: string, to: (value: string) => Href) => (target: Target) => {
  const value = target[field];
  return typeof value === "string" ? to(value) : undefined;
};

const MY_TEAM = always({ pathname: "/team" });
const TEAMS = always({ pathname: "/teams" });
const ENTRY = withId("entryId", (entryId) => ({
  pathname: "/entries/[entryId]",
  params: { entryId },
}));
const CLAIM = withId("missionClaimId", (claimId) => ({
  pathname: "/claims/[claimId]",
  params: { claimId },
}));

// Each kind's destination. No role surface on mobile, so roleGranted, roleRevoked
// and kinds not listed here have none.
// A Map rather than an object, so a kind such as "toString" finds nothing.
const HREFS = new Map<unknown, (target: Target) => Href | undefined>([
  ["joinRequestReceived", MY_TEAM],
  ["joinRequestAccepted", MY_TEAM],
  ["inviteAccepted", MY_TEAM],
  ["memberJoined", MY_TEAM],
  ["memberLeft", MY_TEAM],
  ["memberRemoved", MY_TEAM],
  ["captaincyTransferred", MY_TEAM],
  [
    "inviteReceived",
    withId("joinRequestId", (invite) => ({ pathname: "/teams", params: { invite } })),
  ],
  ["joinRequestRejected", TEAMS],
  ["teamDeleted", TEAMS],
  [
    "participationRequested",
    withId("entryId", (entryId) => ({
      pathname: "/entries/[entryId]/fulfil",
      params: { entryId },
    })),
  ],
  ["entryApproved", ENTRY],
  ["entryRejected", ENTRY],
  ["missionClaimApproved", CLAIM],
  ["missionClaimRejected", CLAIM],
  ["adjustmentPosted", always({ pathname: "/team", params: { focus: "ledger" } })],
  [
    "missionOpened",
    withId("missionId", (missionId) => ({
      pathname: "/missions/[missionId]",
      params: { missionId },
    })),
  ],
  ["competitionStarted", always("/")],
  ["competitionEnded", always("/standings")],
]);
