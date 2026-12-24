import { describe, expect, test } from "bun:test";
import { locales } from "@urban-legends/i18n";
import {
  isNotificationKind,
  notificationText,
  PUSH_PREFERENCE_CATEGORIES,
  type NotificationEvent,
  type NotificationKind,
  type NotificationNames,
} from "./index";

// One event per kind: the mapped type makes a missing kind a typecheck failure.
const EVENTS: { [K in NotificationKind]: Extract<NotificationEvent, { kind: K }> } = {
  joinRequestReceived: {
    kind: "joinRequestReceived",
    joinRequestId: "jr1",
    teamId: "t1",
    userId: "u1",
  },
  inviteReceived: { kind: "inviteReceived", joinRequestId: "jr1", teamId: "t1" },
  joinRequestAccepted: { kind: "joinRequestAccepted", teamId: "t1" },
  joinRequestRejected: { kind: "joinRequestRejected", teamId: "t1" },
  inviteAccepted: { kind: "inviteAccepted", teamId: "t1", userId: "u1" },
  memberJoined: { kind: "memberJoined", teamId: "t1", userId: "u1" },
  memberLeft: { kind: "memberLeft", teamId: "t1", userId: "u1" },
  memberRemoved: { kind: "memberRemoved", teamId: "t1" },
  captaincyTransferred: { kind: "captaincyTransferred", teamId: "t1" },
  teamDeleted: { kind: "teamDeleted", teamId: "t1" },
  participationRequested: { kind: "participationRequested", entryId: "e1", teamId: "t1" },
  entryApproved: {
    kind: "entryApproved",
    entryId: "e1",
    teamId: "t1",
    amount: 4,
    teamAmount: 12,
    groupQualified: false,
  },
  entryRejected: {
    kind: "entryRejected",
    entryId: "e1",
    teamId: "t1",
    reason: "Blurry photo",
    reversed: false,
  },
  missionClaimApproved: {
    kind: "missionClaimApproved",
    missionClaimId: "mc1",
    missionId: "m1",
    teamId: "t1",
    amount: 50,
  },
  missionClaimRejected: {
    kind: "missionClaimRejected",
    missionClaimId: "mc1",
    missionId: "m1",
    teamId: "t1",
    reason: "Wrong place",
    reversed: false,
  },
  adjustmentPosted: {
    kind: "adjustmentPosted",
    ledgerId: "l1",
    teamId: "t1",
    amount: -10,
    reason: "Late check-in",
    reversal: false,
  },
  missionOpened: { kind: "missionOpened", missionId: "m1" },
  competitionStarted: { kind: "competitionStarted" },
  competitionEnded: { kind: "competitionEnded", teamId: "t1", rank: 3, teamTotal: 12500 },
  roleGranted: { kind: "roleGranted", grant: { scope: "competition", role: "reviewer" } },
  roleRevoked: { kind: "roleRevoked", grant: { scope: "competition", role: "reviewer" } },
};

const NAMES = {
  competition: "Lisbon Night Run",
  team: "Night Owls",
  user: "Ana Silva",
  mission: "Find the Tram",
} as const satisfies Required<NotificationNames>;

type NameField = keyof typeof NAMES;

// The names each kind's body shows, for the fixture events above.
const NEEDS: Record<NotificationKind, readonly NameField[]> = {
  joinRequestReceived: ["user", "team"],
  inviteReceived: ["team"],
  joinRequestAccepted: ["team"],
  joinRequestRejected: ["team"],
  inviteAccepted: ["user", "team"],
  memberJoined: ["user", "team"],
  memberLeft: ["user", "team"],
  memberRemoved: ["team"],
  captaincyTransferred: ["team"],
  teamDeleted: ["team"],
  participationRequested: ["team"],
  entryApproved: ["team"],
  entryRejected: ["team"],
  missionClaimApproved: ["team", "mission"],
  missionClaimRejected: ["mission"],
  adjustmentPosted: ["team"],
  missionOpened: ["mission", "competition"],
  competitionStarted: ["competition"],
  competitionEnded: ["team", "competition"],
  roleGranted: ["competition"],
  roleRevoked: ["competition"],
};

const KINDS = Object.keys(EVENTS) as NotificationKind[];
const BY_LOCALE = KINDS.flatMap((kind) => locales.map((locale) => [kind, locale] as const));

function render(
  event: NotificationEvent,
  locale: (typeof locales)[number],
  names: NotificationNames = NAMES,
) {
  return notificationText(event, names, { locale });
}

function body(event: NotificationEvent, locale: (typeof locales)[number]) {
  return render(event, locale).body;
}

describe("notificationText", () => {
  test.each(BY_LOCALE)("%s renders a clean title and body in %s", (kind, locale) => {
    const { title, body } = render(EVENTS[kind], locale);
    for (const text of [title, body]) {
      expect(text.trim()).not.toBe("");
      expect(text).not.toContain("undefined");
      expect(text).not.toContain("{");
      expect(text).not.toContain("}");
    }
  });

  test.each(BY_LOCALE)("%s names what it is about in %s", (kind, locale) => {
    const { body } = render(EVENTS[kind], locale);
    for (const field of NEEDS[kind]) expect(body).toContain(NAMES[field]);
  });

  test.each(KINDS.flatMap((kind) => NEEDS[kind].map((field) => [kind, field] as const)))(
    "%s throws without names.%s",
    (kind, field) => {
      const { [field]: _, ...rest } = NAMES;
      expect(() => notificationText(EVENTS[kind], rest, { locale: "en" })).toThrow(
        `notificationText: ${kind} needs names.${field}`,
      );
    },
  );

  test.each(["joinRequestReceived", "inviteAccepted", "memberJoined", "memberLeft"] as const)(
    "%s names a deleted User with the translated label",
    (kind) => {
      const names = { ...NAMES, user: { deleted: true } } as const;
      const en = render(EVENTS[kind], "en", names).body;
      const pt = render(EVENTS[kind], "pt", names).body;
      expect(en).toContain("Deleted user");
      expect(pt).toContain("Utilizador eliminado");
      for (const text of [en, pt]) {
        expect(text).not.toContain("deleted: true");
        expect(text).not.toContain("[object Object]");
      }
    },
  );

  test("formats amounts for the locale", () => {
    const approved = { ...EVENTS.entryApproved, amount: 1500 };
    expect(body(approved, "en")).toContain("1,500");
    expect(body(approved, "pt")).toContain("1.500");
  });

  test("signs adjustments", () => {
    const debit = { ...EVENTS.adjustmentPosted, amount: -1500 };
    expect(body(debit, "en")).toContain("-1,500");
    expect(body(debit, "pt")).toContain("-1.500");
    const credit = { ...EVENTS.adjustmentPosted, amount: 25 };
    expect(body(credit, "en")).toContain("+25");
    expect(body(credit, "pt")).toContain("+25");
  });

  test("formats the final rank and total", () => {
    const ended = { ...EVENTS.competitionEnded, rank: 3, teamTotal: 12500 };
    expect(body(ended, "en")).toContain("3");
    expect(body(ended, "en")).toContain("12,500");
    expect(body(ended, "pt")).toContain("3");
    expect(body(ended, "pt")).toContain("12.500");
  });

  test("selects the plural from the amount", () => {
    const one = { ...EVENTS.entryApproved, amount: 1 };
    expect(body(one, "en")).toContain("1 point ");
    expect(body(one, "pt")).toContain("1 ponto ");
    const four = { ...EVENTS.entryApproved, amount: 4 };
    expect(body(four, "en")).toContain("4 points");
    expect(body(four, "pt")).toContain("4 pontos");
  });

  // European Portuguese, as the catalogue is written: only exactly one is
  // singular. `Intl.PluralRules("pt")` is Brazilian and would say "0 ponto".
  test.each([
    { ...EVENTS.entryApproved, amount: 0 },
    { ...EVENTS.missionClaimApproved, amount: 0 },
    { ...EVENTS.adjustmentPosted, amount: 0 },
    { ...EVENTS.competitionEnded, teamTotal: 0 },
  ])("$kind uses the plural for zero", (event) => {
    expect(body(event, "en")).toContain("0 points");
    expect(body(event, "pt")).toContain("0 pontos");
  });

  test("selects the plural from the magnitude of a signed amount", () => {
    const debit = { ...EVENTS.adjustmentPosted, amount: -1 };
    expect(body(debit, "en")).toContain("-1 point ");
    expect(body(debit, "pt")).toContain("-1 ponto ");
  });

  test("names a Competition role and its Competition", () => {
    const granted = {
      kind: "roleGranted",
      grant: { scope: "competition", role: "reviewer" },
    } as const;
    expect(body(granted, "en")).toContain("Reviewer");
    expect(body(granted, "en")).toContain(NAMES.competition);
    expect(body(granted, "pt")).toContain("Revisor");
    expect(body(granted, "pt")).toContain(NAMES.competition);
  });

  test("names a system role and the app, needing no Competition", () => {
    const granted = { kind: "roleGranted", grant: { scope: "system", role: "admin" } } as const;
    for (const [locale, role] of [
      ["en", "Admin"],
      ["pt", "Administrador"],
    ] as const) {
      const text = notificationText(granted, {}, { locale }).body;
      expect(text).toContain(role);
      expect(text).toContain("Urban Legends");
    }
  });

  test.each([
    ["admin", "Admin", "Administrador"],
    ["organizer", "Organizer", "Organizador"],
  ] as const)("roleRevoked names the system role %s", (role, en, pt) => {
    const revoked = { kind: "roleRevoked", grant: { scope: "system", role } } as const;
    expect(body(revoked, "en")).toContain(en);
    expect(body(revoked, "pt")).toContain(pt);
  });

  test.each([
    ["competition_manager", "Competition manager", "Gestor de competição"],
    ["reviewer", "Reviewer", "Revisor"],
  ] as const)("roleRevoked names the Competition role %s", (role, en, pt) => {
    const revoked = { kind: "roleRevoked", grant: { scope: "competition", role } } as const;
    expect(body(revoked, "en")).toContain(en);
    expect(body(revoked, "pt")).toContain(pt);
  });
});

describe("PUSH_PREFERENCE_CATEGORIES", () => {
  test("lists each push category once, in settings order, with its label", () => {
    const listed = PUSH_PREFERENCE_CATEGORIES.map(
      ({ category, label }) => `${category}: ${label({}, { locale: "en" })}`,
    );
    expect(listed).toEqual([
      "team: Team",
      "review: Review",
      "competition: Competition",
      "roles: Roles",
    ]);
  });
});

test("a kind is known when it has a text, whatever else a push's data names", () => {
  expect(Object.keys(EVENTS).every(isNotificationKind)).toBe(true);
  expect(["toString", "fromTheFuture", "", undefined, 3].filter(isNotificationKind)).toEqual([]);
});
