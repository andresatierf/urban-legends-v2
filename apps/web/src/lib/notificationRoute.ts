import type { NotificationEvent, NotificationKind } from "@urban-legends/domain";

// Where an inbox item opens, by kind (docs/layouts/web.md section 6). A mapped
// type: a kind added to the domain union fails the typecheck here.

type EventOf<K extends NotificationKind> = Extract<NotificationEvent, { kind: K }>;

type Route = (c: string, event: NotificationEvent) => string;

const team = (c: string, event: { teamId: string }) => `${c}/teams/${event.teamId}`;
const entry = (c: string, event: { entryId: string }) => `${c}/entries/${event.entryId}`;
const claim = (c: string, event: { missionId: string; missionClaimId: string }) =>
  `${c}/missions/${event.missionId}/claims/${event.missionClaimId}`;
const competition = (c: string) => c;

const ROUTES: { [K in NotificationKind]: (c: string, event: EventOf<K>) => string } = {
  joinRequestReceived: (c, event) => `${c}/teams/${event.teamId}/requests`,
  inviteReceived: team,
  joinRequestAccepted: team,
  joinRequestRejected: team,
  inviteAccepted: team,
  memberJoined: team,
  memberLeft: team,
  memberRemoved: team,
  captaincyTransferred: team,
  adjustmentPosted: team,
  teamDeleted: (c) => `${c}/teams`,
  participationRequested: entry,
  entryApproved: entry,
  entryRejected: entry,
  missionClaimApproved: claim,
  missionClaimRejected: claim,
  missionOpened: (c, event) => `${c}/missions/${event.missionId}`,
  competitionStarted: competition,
  competitionEnded: competition,
  roleGranted: competition,
  roleRevoked: competition,
};

/** The item's route. A plain `string`, so links to routes not declared yet still typecheck. */
export function notificationRoute({
  competitionId,
  event,
}: {
  competitionId?: string;
  event: NotificationEvent;
}): string {
  // Only System-scope role events have no Competition.
  if (competitionId === undefined) return "/";
  return (ROUTES[event.kind] as Route)(`/c/${competitionId}`, event);
}
