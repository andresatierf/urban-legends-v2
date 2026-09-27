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
export function notificationHref(target: Readonly<Record<string, unknown>>): NotificationDestination {
  const { competitionId } = target;
  if (typeof competitionId !== "string") return INBOX;
  const href = hrefOf(target);
  return href === undefined ? INBOX : { competitionId, href };
}

function hrefOf(target: Readonly<Record<string, unknown>>): Href | undefined {
  // An id the payload must carry; undefined when it is missing or not a string.
  const id = (field: string) => {
    const value = target[field];
    return typeof value === "string" ? value : undefined;
  };
  const withId = (field: string, to: (value: string) => Href) => {
    const value = id(field);
    return value === undefined ? undefined : to(value);
  };

  switch (target.kind) {
    case "joinRequestReceived":
    case "joinRequestAccepted":
    case "inviteAccepted":
    case "memberJoined":
    case "memberLeft":
    case "memberRemoved":
    case "captaincyTransferred":
      return { pathname: "/team" };
    case "inviteReceived":
      return withId("joinRequestId", (invite) => ({ pathname: "/teams", params: { invite } }));
    case "joinRequestRejected":
    case "teamDeleted":
      return { pathname: "/teams" };
    case "participationRequested":
      return withId("entryId", (entryId) => ({ pathname: "/entries/[entryId]/fulfil", params: { entryId } }));
    case "entryApproved":
    case "entryRejected":
      return withId("entryId", (entryId) => ({ pathname: "/entries/[entryId]", params: { entryId } }));
    case "missionClaimApproved":
    case "missionClaimRejected":
      return withId("missionClaimId", (claimId) => ({ pathname: "/claims/[claimId]", params: { claimId } }));
    case "adjustmentPosted":
      return { pathname: "/team", params: { focus: "ledger" } };
    case "missionOpened":
      return withId("missionId", (missionId) => ({ pathname: "/missions/[missionId]", params: { missionId } }));
    case "competitionStarted":
      return "/";
    case "competitionEnded":
      return "/standings";
    // No role surface on mobile; roleGranted, roleRevoked and unknown kinds.
    default:
      return undefined;
  }
}
