import { type Locale, m } from "@urban-legends/i18n";
import type { CompetitionRole, SystemRole } from "./authority";
import type { DeletedUser } from "./index";

// A notification's title and body, rendered from its `event` in the
// recipient's locale. One function for the inbox on both apps and for the push
// text Convex sends, so the three can never word the same row differently.
//
// The event is restated structurally rather than imported: the backend's
// validator (packages/backend/convex/notifications.ts) depends on this package,
// not the other way round. Ids are plain strings, which Convex's branded `Id<>`
// strings satisfy, and the backend checks at compile time that its union and
// this one agree.

type RoleGrant =
  | { scope: "system"; role: SystemRole }
  | { scope: "competition"; role: CompetitionRole };

export type NotificationEvent =
  // ── team ──
  | { kind: "joinRequestReceived"; joinRequestId: string; teamId: string; userId: string }
  | { kind: "inviteReceived"; joinRequestId: string; teamId: string }
  | { kind: "joinRequestAccepted"; teamId: string }
  | { kind: "joinRequestRejected"; teamId: string }
  | { kind: "inviteAccepted"; teamId: string; userId: string }
  | { kind: "memberJoined"; teamId: string; userId: string }
  | { kind: "memberLeft"; teamId: string; userId: string }
  | { kind: "memberRemoved"; teamId: string }
  | { kind: "captaincyTransferred"; teamId: string }
  | { kind: "teamDeleted"; teamId: string }
  // ── review ──
  | { kind: "participationRequested"; entryId: string; teamId: string }
  | {
      kind: "entryApproved";
      entryId: string;
      teamId: string;
      amount: number;
      teamAmount: number;
      groupQualified: boolean;
    }
  | { kind: "entryRejected"; entryId: string; teamId: string; reason: string; reversed: boolean }
  | {
      kind: "missionClaimApproved";
      missionClaimId: string;
      missionId: string;
      teamId: string;
      amount: number;
    }
  | {
      kind: "missionClaimRejected";
      missionClaimId: string;
      missionId: string;
      teamId: string;
      reason: string;
      reversed: boolean;
    }
  | {
      kind: "adjustmentPosted";
      ledgerId: string;
      teamId: string;
      amount: number;
      reason: string;
      reversal: boolean;
    }
  // ── competition ──
  | { kind: "missionOpened"; missionId: string }
  | { kind: "competitionStarted" }
  | { kind: "competitionEnded"; teamId: string; rank: number; teamTotal: number }
  // ── roles ──
  | { kind: "roleGranted"; grant: RoleGrant }
  | { kind: "roleRevoked"; grant: RoleGrant };

export type NotificationKind = NotificationEvent["kind"];

// The display names a row's ids resolve to, joined at read time by the caller.
// Which ones a kind needs follows from its body; a missing one throws.
export type NotificationNames = {
  competition?: string;
  team?: string;
  user?: string | DeletedUser;
  mission?: string;
};

type NotificationText = { title: string; body: string };

// Plain `String` where a runtime has no `Intl`: ADR-0009 has code guard it.
function formatNumber(n: number, locale: Locale, signed = false): string {
  if (typeof Intl === "undefined") return signed && n > 0 ? `+${n}` : String(n);
  return new Intl.NumberFormat(locale, signed ? { signDisplay: "exceptZero" } : {}).format(n);
}

// An amount as a plural message takes it: `count` selects the form by
// magnitude and is never printed; `points` is what the text shows.
function points(amount: number, locale: Locale, signed = false) {
  return { count: Math.abs(amount), points: formatNumber(amount, locale, signed) };
}

// The notification categories a User turns push on and off for, in the order
// both apps' settings list them. The backend's preferences validator holds the
// same keys; each app indexes its stored preferences by `category`.
export const PUSH_PREFERENCE_CATEGORIES = [
  { category: "team", label: m["pushPreferences.team"] },
  { category: "review", label: m["pushPreferences.review"] },
  { category: "competition", label: m["pushPreferences.competition"] },
  { category: "roles", label: m["pushPreferences.roles"] },
] as const;

const ROLE_NAME = {
  admin: m["role.admin"],
  organizer: m["role.organizer"],
  competition_manager: m["role.competitionManager"],
  reviewer: m["role.reviewer"],
} satisfies Record<SystemRole | CompetitionRole, unknown>;

type EventOf<K extends NotificationKind> = Extract<NotificationEvent, { kind: K }>;

// The names and locale a kind's text draws on; each name lookup throws when the
// caller did not supply it.
type Resolve = {
  locale: Locale;
  team: () => string;
  mission: () => string;
  competition: () => string;
  user: () => string;
  role: (grant: RoleGrant) => { role: string; place: string };
};

type Render = (event: NotificationEvent, resolve: Resolve) => NotificationText;

// One renderer per kind. A mapped type, so a kind added to the union fails the
// typecheck here until it has its text.
const TEXT: { [K in NotificationKind]: (event: EventOf<K>, resolve: Resolve) => NotificationText } =
  {
    joinRequestReceived: (_, { locale, user, team }) => ({
      title: m["notification.joinRequestReceived.title"]({}, { locale }),
      body: m["notification.joinRequestReceived.body"]({ user: user(), team: team() }, { locale }),
    }),
    inviteReceived: (_, { locale, team }) => ({
      title: m["notification.inviteReceived.title"]({}, { locale }),
      body: m["notification.inviteReceived.body"]({ team: team() }, { locale }),
    }),
    joinRequestAccepted: (_, { locale, team }) => ({
      title: m["notification.joinRequestAccepted.title"]({}, { locale }),
      body: m["notification.joinRequestAccepted.body"]({ team: team() }, { locale }),
    }),
    joinRequestRejected: (_, { locale, team }) => ({
      title: m["notification.joinRequestRejected.title"]({}, { locale }),
      body: m["notification.joinRequestRejected.body"]({ team: team() }, { locale }),
    }),
    inviteAccepted: (_, { locale, user, team }) => ({
      title: m["notification.inviteAccepted.title"]({}, { locale }),
      body: m["notification.inviteAccepted.body"]({ user: user(), team: team() }, { locale }),
    }),
    memberJoined: (_, { locale, user, team }) => ({
      title: m["notification.memberJoined.title"]({}, { locale }),
      body: m["notification.memberJoined.body"]({ user: user(), team: team() }, { locale }),
    }),
    memberLeft: (_, { locale, user, team }) => ({
      title: m["notification.memberLeft.title"]({}, { locale }),
      body: m["notification.memberLeft.body"]({ user: user(), team: team() }, { locale }),
    }),
    memberRemoved: (_, { locale, team }) => ({
      title: m["notification.memberRemoved.title"]({}, { locale }),
      body: m["notification.memberRemoved.body"]({ team: team() }, { locale }),
    }),
    captaincyTransferred: (_, { locale, team }) => ({
      title: m["notification.captaincyTransferred.title"]({}, { locale }),
      body: m["notification.captaincyTransferred.body"]({ team: team() }, { locale }),
    }),
    teamDeleted: (_, { locale, team }) => ({
      title: m["notification.teamDeleted.title"]({}, { locale }),
      body: m["notification.teamDeleted.body"]({ team: team() }, { locale }),
    }),
    participationRequested: (_, { locale, team }) => ({
      title: m["notification.participationRequested.title"]({}, { locale }),
      body: m["notification.participationRequested.body"]({ team: team() }, { locale }),
    }),
    entryApproved: (event, { locale, team }) => ({
      title: m["notification.entryApproved.title"]({}, { locale }),
      body: m["notification.entryApproved.body"](
        { ...points(event.amount, locale), team: team() },
        { locale },
      ),
    }),
    entryRejected: (event, { locale, team }) => ({
      title: m["notification.entryRejected.title"]({}, { locale }),
      body: m["notification.entryRejected.body"](
        { team: team(), reason: event.reason },
        { locale },
      ),
    }),
    missionClaimApproved: (event, { locale, team, mission }) => ({
      title: m["notification.missionClaimApproved.title"]({}, { locale }),
      body: m["notification.missionClaimApproved.body"](
        { ...points(event.amount, locale), team: team(), mission: mission() },
        { locale },
      ),
    }),
    missionClaimRejected: (event, { locale, mission }) => ({
      title: m["notification.missionClaimRejected.title"]({}, { locale }),
      body: m["notification.missionClaimRejected.body"](
        { mission: mission(), reason: event.reason },
        { locale },
      ),
    }),
    adjustmentPosted: (event, { locale, team }) => ({
      title: m["notification.adjustmentPosted.title"]({}, { locale }),
      body: m["notification.adjustmentPosted.body"](
        { ...points(event.amount, locale, true), team: team(), reason: event.reason },
        { locale },
      ),
    }),
    missionOpened: (_, { locale, mission, competition }) => ({
      title: m["notification.missionOpened.title"]({}, { locale }),
      body: m["notification.missionOpened.body"](
        { mission: mission(), competition: competition() },
        { locale },
      ),
    }),
    competitionStarted: (_, { locale, competition }) => ({
      title: m["notification.competitionStarted.title"]({}, { locale }),
      body: m["notification.competitionStarted.body"]({ competition: competition() }, { locale }),
    }),
    competitionEnded: (event, { locale, team, competition }) => ({
      title: m["notification.competitionEnded.title"]({}, { locale }),
      body: m["notification.competitionEnded.body"](
        {
          ...points(event.teamTotal, locale),
          rank: formatNumber(event.rank, locale),
          team: team(),
          competition: competition(),
        },
        { locale },
      ),
    }),
    roleGranted: (event, { locale, role }) => ({
      title: m["notification.roleGranted.title"]({}, { locale }),
      body: m["notification.roleGranted.body"](role(event.grant), { locale }),
    }),
    roleRevoked: (event, { locale, role }) => ({
      title: m["notification.roleRevoked.title"]({}, { locale }),
      body: m["notification.roleRevoked.body"](role(event.grant), { locale }),
    }),
  };

/** Whether `kind`, from outside the typed app (a push's data), is a kind this build knows. */
export function isNotificationKind(kind: unknown): kind is NotificationKind {
  return typeof kind === "string" && Object.hasOwn(TEXT, kind);
}

function resolver(event: NotificationEvent, names: NotificationNames, locale: Locale): Resolve {
  const need = <F extends keyof NotificationNames>(field: F): NonNullable<NotificationNames[F]> => {
    const name = names[field];
    if (name === undefined) throw new Error(`notificationText: ${event.kind} needs names.${field}`);
    return name;
  };
  const competition = () => need("competition");
  return {
    locale,
    team: () => need("team"),
    mission: () => need("mission"),
    competition,
    user: () => {
      const name = need("user");
      return typeof name === "string" ? name : m["user.deleted"]({}, { locale });
    },
    role: (grant) => ({
      role: ROLE_NAME[grant.role]({}, { locale }),
      place: grant.scope === "system" ? m["common.appName"]({}, { locale }) : competition(),
    }),
  };
}

export function notificationText(
  event: NotificationEvent,
  names: NotificationNames,
  { locale }: { locale: Locale },
): NotificationText {
  const render = TEXT[event.kind] as Render | undefined;
  if (render === undefined)
    throw new Error(`notificationText: unhandled kind ${JSON.stringify(event)}`);
  return render(event, resolver(event, names, locale));
}
