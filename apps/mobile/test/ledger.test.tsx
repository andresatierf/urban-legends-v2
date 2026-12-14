import { beforeEach, expect, jest, test } from "@jest/globals";
import { api } from "@urban-legends/backend/api";
import type { TestBackend } from "@urban-legends/backend/testing";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { AccessibilityInfo, ScrollView } from "react-native";
import { expectAnnounced, expectTarget } from "./a11y";
import { renderAt } from "./renderAt";
import {
  nameUser,
  remember,
  seedAdjustment,
  seedMission,
  seedSeason,
  seedTeam,
  seedUser,
} from "./seed";

// A Team 'Alpha' in the 2026 fixture's active Competition, with its Captain Al
// and the viewer, member Sam, on the roster. Its rows are posted by the
// fixture's manager through the real Adjustment mutations, or through the
// ledger module by `seedAdjustment`. Every call through `t` after render goes
// through act(), as it re-runs the screen's live queries.

type Screen = Awaited<ReturnType<typeof renderAt>>["screen"];

// oxlint-disable-next-line typescript/unbound-method -- the preset's jest.fn, read only to assert calls
const scrollTo = jest.mocked(ScrollView.prototype.scrollTo);
const MANAGER = { subject: "user_2026_creator" };

beforeEach(() => {
  scrollTo.mockClear();
});

async function seedAlpha(t: TestBackend) {
  const competitionId = await seedSeason(t, "2026");
  const al = await seedUser(t, "user_alpha", { firstName: "Al" });
  const sam = await seedUser(t, "user_sam", { firstName: "Sam" });
  const alpha = await seedTeam(t, competitionId, {
    name: "Alpha",
    joinPolicy: "open",
    captainId: al,
    memberIds: [sam],
  });
  await remember(competitionId);
  return { competitionId, alpha, al, sam };
}

// A Team-wide bonus, a penalty aimed at Sam, then the bonus reversed.
async function seedPostedAndReversed(t: TestBackend) {
  const seeded = await seedAlpha(t);
  const manager = t.withIdentity(MANAGER);
  const bonus = await manager.mutation(api.ledger.postAdjustment, {
    teamId: seeded.alpha,
    amount: 20,
    reason: "Parade bonus",
  });
  const penalty = await manager.mutation(api.ledger.postAdjustment, {
    teamId: seeded.alpha,
    userId: seeded.sam,
    amount: -5,
    reason: "Late check-in",
  });
  await manager.mutation(api.ledger.reverseAdjustment, { ledgerId: bonus, reason: "Posted twice" });
  const reversal = await t.run(async (ctx) => {
    const row = (await ctx.db.query("ledger").collect()).find((row) => row.reversalOf === bonus);
    if (row === undefined) throw new Error("no Reversal");
    return row._id;
  });
  return { ...seeded, bonus, penalty, reversal };
}

// Each ledger row is one stop whose label summarises it, led by its signed amount: "+20, Team, …".
const ROW = /^[+-]\d+, /;
async function ledgerRows(screen: Screen) {
  await screen.findAllByLabelText(ROW);
  return screen.getAllByLabelText(ROW);
}
const labelsOf = (rows: Awaited<ReturnType<typeof ledgerRows>>) =>
  // A linked row is a Pressable, which hands its aria-label on as accessibilityLabel; an unlinked one keeps it.
  rows.map((row) => (row.props.accessibilityLabel ?? row.props["aria-label"]) as string);
// A count, not the rows: a failing poll would otherwise pretty-print the whole tree, for seconds.
const rowCount = (screen: Screen) => screen.queryAllByLabelText(ROW).length;
// Rows show the time only when they happened on the day they were posted, the heading above them.
const WHEN = "\\d{1,2}:\\d{2}\\s[AP]M";

test("My Team lists its Ledger newest first: a Reversal, a User's penalty, and the reversed original", async () => {
  const { screen } = await renderAt("/team", { as: "user_sam", seed: seedPostedAndReversed });

  expect(await screen.findByRole("heading", { name: "Points history" })).toBeTruthy();
  const rows = await ledgerRows(screen);
  const when = (label: string) =>
    new RegExp(`^${label.replace("+", "\\+").replace("WHEN", WHEN)}$`);
  const labels = labelsOf(rows);
  expect(labels).toHaveLength(3);
  expect(labels[0]).toMatch(when("-20, Team, Reversal of Adjustment, WHEN, Posted twice"));
  expect(labels[1]).toMatch(when("-5, Sam, Adjustment, WHEN, Late check-in"));
  expect(labels[2]).toMatch(when("+20, Team, Adjustment, WHEN, Parade bonus, Reversed"));
  const [undo, fine, original] = rows.map((row) => within(row));

  // A Reversal is named in text; its amount is muted too, an original's is not.
  expect(undo!.getByText("Reversal of Adjustment")).toBeTruthy();
  expect(undo!.getByText("-20").props.className).toContain("text-muted-foreground");
  expect(original!.getByText("+20").props.className).not.toContain("text-muted-foreground");
  expect(fine!.getByText("-5").props.className).not.toContain("text-muted-foreground");
  expect(undo!.queryByText("Reversed")).toBeNull();
  expect(fine!.getByLabelText("Sam")).toBeTruthy();
  expect(fine!.queryByText("Team")).toBeNull();
  // "Reversed" is a muted marker, not a badge or the accent colour.
  expect(original!.getByText("Reversed").props.className).toContain("text-muted-foreground");
});

test("rows sit under the day they were posted, each with a muted net, a row that happened on another day showing its date", async () => {
  const { screen } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => {
      const { alpha } = await seedAlpha(t);
      // Posted first but recorded as happening on an older day, then two more today: one
      // posted day, never the older day brought back. Noon UTC is the same calendar day in
      // the Competition's zone, whichever it is.
      const old = await seedAdjustment(t, alpha, -3);
      await t.run((ctx) => ctx.db.patch(old._id, { occurredAt: Date.UTC(2025, 0, 6, 12) }));
      await seedAdjustment(t, alpha, 20);
      await seedAdjustment(t, alpha, -5);
    },
  });

  await ledgerRows(screen);
  // The day headings follow the section's own, "Points history", which is My Team's last.
  const headings = screen
    .getAllByRole("heading")
    .map((heading) => heading.props.children as string);
  expect(headings.slice(headings.indexOf("Points history"))).toEqual([
    "Points history",
    "Posted today",
  ]);
  const net = screen.getByText("Net +12");
  expect(net.props.className).toContain("text-muted-foreground");
  expect(net.props.className).toContain("tabular-nums");
  // The row that happened on another day reads its date as well as its time.
  const [, , older] = labelsOf(screen.getAllByLabelText(ROW));
  expect(older).toMatch(
    new RegExp(`^-3, Team, Adjustment, Jan 6, 2025,? (at )?${WHEN}, Seeded adjustment\\.$`),
  );
});

test("the signed points use tabular figures", async () => {
  const { screen } = await renderAt("/team", { as: "user_sam", seed: seedPostedAndReversed });

  const [, fine] = await ledgerRows(screen);
  expect(within(fine!).getByText("-5").props.className).toContain("tabular-nums");
});

test("a Mission row opens its MissionClaim", async () => {
  let claimId: string | undefined;
  const { screen } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => {
      const { competitionId, alpha } = await seedAlpha(t);
      const missionId = await seedMission(t, competitionId, {
        title: "Stairs",
        status: "open",
        startsAt: 0,
        endsAt: Date.UTC(2099, 0, 1),
      });
      claimId = await t.withIdentity(MANAGER).mutation(api.missionClaims.record, {
        missionId,
        teamId: alpha,
        note: "Seen it.",
        linkedEntryIds: [],
      });
    },
  });

  fireEvent.press(await screen.findByRole("link", { name: /, Stairs, / }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${claimId}`));
});

test("a Team with no ledger rows says so", async () => {
  const { screen } = await renderAt("/team", { as: "user_sam", seed: seedAlpha });

  expect(await screen.findByRole("heading", { name: "Points history" })).toBeTruthy();
  expect(await screen.findByText("No points yet")).toBeTruthy();
  expect(rowCount(screen)).toBe(0);
});

test("Show more loads older rows, announces them, focuses the first, and then reads All N shown", async () => {
  const focused = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent");
  const { screen } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => {
      const { alpha } = await seedAlpha(t);
      for (let index = 1; index <= 21; index++) await seedAdjustment(t, alpha, index);
    },
  });

  await waitFor(() => expect(rowCount(screen)).toBe(20));
  // Newest first: the last seeded leads, and the first is past the page.
  expect(labelsOf(screen.getAllByLabelText(ROW))[0]).toMatch(/^\+21, /);
  expect(screen.queryByText("+1")).toBeNull();
  expect(screen.queryByText(/^All \d+ shown$/)).toBeNull();

  const more = screen.getByRole("button", { name: "Show more" });
  expectTarget(more);
  fireEvent.press(more);

  await waitFor(() => expect(rowCount(screen)).toBe(21));
  expect(screen.getByText("+1")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
  expect(screen.getByText("All 21 shown")).toBeTruthy();
  expectAnnounced("1 more shown");
  // The first newly loaded row takes screen-reader focus.
  const first = screen.getAllByLabelText(ROW)[20]!;
  expect(focused).toHaveBeenCalledWith(expect.anything(), "focus");
  // jest-expo's View is a class component: the focused instance carries the row's own props.
  const target = focused.mock.calls.at(-1)![0] as unknown as { props: Record<string, unknown> };
  expect(target.props["aria-label"]).toBe(labelsOf([first])[0]);
  expect(labelsOf([first])[0]).toMatch(/^\+1, /);
});

test("a new Adjustment appears at the top without a reload", async () => {
  let seeded: Awaited<ReturnType<typeof seedPostedAndReversed>> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => (seeded = await seedPostedAndReversed(t)),
  });
  expect(await ledgerRows(screen)).toHaveLength(3);

  await act(() =>
    t.withIdentity(MANAGER).mutation(api.ledger.postAdjustment, {
      teamId: seeded!.alpha,
      amount: 12,
      reason: "Best costume",
    }),
  );

  await waitFor(() => expect(rowCount(screen)).toBe(4));
  const top = within(screen.getAllByLabelText(ROW)[0]!);
  expect(top.getByText("+12")).toBeTruthy();
  expect(top.getByText("Best costume")).toBeTruthy();
  expect(screen.getPathname()).toBe("/team");
});

test("?focus=ledger scrolls My Team to the Ledger once it is laid out", async () => {
  const { screen } = await renderAt("/team?focus=ledger", {
    as: "user_sam",
    seed: seedPostedAndReversed,
  });

  // A layout event on the heading reaches the section that holds it, as onLayout bubbles in RNTL.
  const ledger = await screen.findByRole("heading", { name: "Points history" });
  fireEvent(ledger, "layout", {
    nativeEvent: { layout: { x: 0, y: 640, width: 320, height: 400 } },
  });

  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ y: 640 }));
});

test("?focus=ledger scrolls once: a later layout (Show more, a new row) leaves the scroll alone", async () => {
  const { screen } = await renderAt("/team?focus=ledger", {
    as: "user_sam",
    seed: seedPostedAndReversed,
  });

  // A layout event on the heading reaches the section that holds it, as onLayout bubbles in RNTL.
  const ledger = await screen.findByRole("heading", { name: "Points history" });
  fireEvent(ledger, "layout", {
    nativeEvent: { layout: { x: 0, y: 640, width: 320, height: 400 } },
  });
  fireEvent(ledger, "layout", {
    nativeEvent: { layout: { x: 0, y: 700, width: 320, height: 800 } },
  });

  expect(scrollTo).toHaveBeenCalledTimes(1);
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ y: 640 }));
});

test("without ?focus=ledger, My Team stays at the top", async () => {
  const { screen } = await renderAt("/team", { as: "user_sam", seed: seedPostedAndReversed });

  // A layout event on the heading reaches the section that holds it, as onLayout bubbles in RNTL.
  const ledger = await screen.findByRole("heading", { name: "Points history" });
  fireEvent(ledger, "layout", {
    nativeEvent: { layout: { x: 0, y: 640, width: 320, height: 400 } },
  });

  expect(scrollTo).not.toHaveBeenCalled();
});

test("tapping an adjustmentPosted inbox item lands on My Team, scrolled to the Ledger", async () => {
  const { screen } = await renderAt("/inbox", {
    as: "user_sam",
    seed: async (t) => {
      const { alpha, sam } = await seedAlpha(t);
      await nameUser(t, "user_sam", "Sam");
      await t.withIdentity(MANAGER).mutation(api.ledger.postAdjustment, {
        teamId: alpha,
        userId: sam,
        amount: 8,
        reason: "Helped a rival",
      });
    },
  });

  fireEvent.press(await screen.findByText("Points adjusted"));

  await waitFor(() => expect(screen.getPathname()).toBe("/team"));
  expect(screen.getSearchParams()).toEqual({ focus: "ledger" });
  // A layout event on the heading reaches the section that holds it, as onLayout bubbles in RNTL.
  const ledger = await screen.findByRole("heading", { name: "Points history" });
  expect(await screen.findByText("Helped a rival")).toBeTruthy();
  fireEvent(ledger, "layout", {
    nativeEvent: { layout: { x: 0, y: 720, width: 320, height: 400 } },
  });
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ y: 720 }));
});
