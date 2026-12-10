import { beforeEach, expect, jest, test } from "@jest/globals";
import { api } from "@urban-legends/backend/api";
import type { TestBackend } from "@urban-legends/backend/testing";
import { act, fireEvent, waitFor, within } from "expo-router/testing-library";
import { ScrollView } from "react-native";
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

async function ledgerRows(screen: Screen) {
  await screen.findAllByTestId(/^ledger-row-/);
  return screen.getAllByTestId(/^ledger-row-/);
}
const idsOf = (rows: Awaited<ReturnType<typeof ledgerRows>>) =>
  rows.map((row) => row.props.testID as string);
// A count, not the rows: a failing poll would otherwise pretty-print the whole tree, for seconds.
const rowCount = (screen: Screen) => screen.queryAllByTestId(/^ledger-row-/).length;

test("My Team lists its Ledger newest first: a Reversal, a User's penalty, and the reversed original", async () => {
  let seeded: Awaited<ReturnType<typeof seedPostedAndReversed>> | undefined;
  const { screen } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => (seeded = await seedPostedAndReversed(t)),
  });
  const { bonus, penalty, reversal } = seeded!;

  expect(await screen.findByRole("header", { name: "Points history" })).toBeTruthy();
  const rows = await ledgerRows(screen);
  expect(idsOf(rows)).toEqual([
    `ledger-row-${reversal}`,
    `ledger-row-${penalty}`,
    `ledger-row-${bonus}`,
  ]);
  const [undo, fine, original] = rows.map((row) => within(row));

  expect(undo!.getByText("Team")).toBeTruthy();
  expect(undo!.getByText("Adjustment")).toBeTruthy();
  expect(undo!.getByText("-20")).toBeTruthy();
  // Muted: the Reversal's amount takes the muted colour token, an original's does not.
  expect(undo!.getByText("-20").props.className).toContain("text-muted-foreground");
  expect(original!.getByText("+20").props.className).not.toContain("text-muted-foreground");
  expect(fine!.getByText("-5").props.className).not.toContain("text-muted-foreground");
  expect(undo!.getByText("Posted twice")).toBeTruthy();
  expect(undo!.queryByText("Reversed")).toBeNull();
  expect(undo!.getByText(/2026/)).toBeTruthy();

  expect(fine!.getByLabelText("Sam")).toBeTruthy();
  expect(fine!.queryByText("Team")).toBeNull();
  expect(fine!.getByText("Adjustment")).toBeTruthy();
  expect(fine!.getByText("-5")).toBeTruthy();
  expect(fine!.getByText("Late check-in")).toBeTruthy();
  expect(fine!.queryByText("Reversed")).toBeNull();

  expect(original!.getByText("Team")).toBeTruthy();
  expect(original!.getByText("+20")).toBeTruthy();
  expect(original!.getByText("Parade bonus")).toBeTruthy();
  expect(original!.getByText("Reversed")).toBeTruthy();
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

  fireEvent.press(await screen.findByRole("link", { name: "Stairs" }));

  await waitFor(() => expect(screen.getPathname()).toBe(`/claims/${claimId}`));
});

test("a Team with no ledger rows says so", async () => {
  const { screen } = await renderAt("/team", { as: "user_sam", seed: seedAlpha });

  expect(await screen.findByRole("header", { name: "Points history" })).toBeTruthy();
  expect(await screen.findByText("No points yet")).toBeTruthy();
  expect(screen.queryAllByTestId(/^ledger-row-/)).toHaveLength(0);
});

test("Show more loads older rows and goes once nothing is left", async () => {
  const { screen } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => {
      const { alpha } = await seedAlpha(t);
      for (let index = 1; index <= 21; index++) await seedAdjustment(t, alpha, index);
    },
  });

  await waitFor(() => expect(rowCount(screen)).toBe(20));
  // Newest first: the last seeded leads, and the first is past the page.
  expect(within(screen.getAllByTestId(/^ledger-row-/)[0]!).getByText("+21")).toBeTruthy();
  expect(screen.queryByText("+1")).toBeNull();

  fireEvent.press(screen.getByRole("button", { name: "Show more" }));

  await waitFor(() => expect(rowCount(screen)).toBe(21));
  expect(screen.getByText("+1")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
});

test("a new Adjustment appears at the top without a reload", async () => {
  let seeded: Awaited<ReturnType<typeof seedPostedAndReversed>> | undefined;
  const { screen, t } = await renderAt("/team", {
    as: "user_sam",
    seed: async (t) => (seeded = await seedPostedAndReversed(t)),
  });
  expect(await ledgerRows(screen)).toHaveLength(3);

  const posted = await act(() =>
    t.withIdentity(MANAGER).mutation(api.ledger.postAdjustment, {
      teamId: seeded!.alpha,
      amount: 12,
      reason: "Best costume",
    }),
  );

  await waitFor(() => expect(rowCount(screen)).toBe(4));
  const top = screen.getAllByTestId(/^ledger-row-/)[0]!;
  expect(top.props.testID).toBe(`ledger-row-${posted}`);
  expect(within(top).getByText("+12")).toBeTruthy();
  expect(within(top).getByText("Best costume")).toBeTruthy();
  expect(screen.getPathname()).toBe("/team");
});

test("?focus=ledger scrolls My Team to the Ledger once it is laid out", async () => {
  const { screen } = await renderAt("/team?focus=ledger", {
    as: "user_sam",
    seed: seedPostedAndReversed,
  });

  const ledger = await screen.findByTestId("team-ledger");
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

  const ledger = await screen.findByTestId("team-ledger");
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

  const ledger = await screen.findByTestId("team-ledger");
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
  const ledger = await screen.findByTestId("team-ledger");
  expect(await within(ledger).findByText("Helped a rival")).toBeTruthy();
  fireEvent(ledger, "layout", {
    nativeEvent: { layout: { x: 0, y: 720, width: 320, height: 400 } },
  });
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ y: 720 }));
});
