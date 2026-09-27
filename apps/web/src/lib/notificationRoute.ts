import type { NotificationEvent } from "@urban-legends/domain";

// Where an inbox item opens, by kind (docs/layouts/web.md section 6). No
// `default`: a kind added to the domain union fails the typecheck here.

/** The item's route. A plain `string`, so links to routes not declared yet still typecheck. */
export function notificationRoute({ competitionId, event }: { competitionId?: string; event: NotificationEvent }): string {
  // Only System-scope role events have no Competition.
  if (competitionId === undefined) return "/";
  const c = `/c/${competitionId}`;

  switch (event.kind) {
    case "joinRequestReceived":
      return `${c}/teams/${event.teamId}/requests`;
    case "inviteReceived":
    case "joinRequestAccepted":
    case "joinRequestRejected":
    case "inviteAccepted":
    case "memberJoined":
    case "memberLeft":
    case "memberRemoved":
    case "captaincyTransferred":
    case "adjustmentPosted":
      return `${c}/teams/${event.teamId}`;
    case "teamDeleted":
      return `${c}/teams`;
    case "participationRequested":
    case "entryApproved":
    case "entryRejected":
      return `${c}/entries/${event.entryId}`;
    case "missionClaimApproved":
    case "missionClaimRejected":
      return `${c}/missions/${event.missionId}/claims/${event.missionClaimId}`;
    case "missionOpened":
      return `${c}/missions/${event.missionId}`;
    case "competitionStarted":
    case "competitionEnded":
    case "roleGranted":
    case "roleRevoked":
      return c;
  }
}
