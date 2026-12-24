import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import { type TestBackend, writeAdjustment } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { describe, expect, test } from "vitest";
import { renderAt } from "./renderAt";
import { sentEvents } from "./sentEvents";
import { ledgerTotal, seedAdjustment, seedFixtures, seedTeam, seedUser, setStatus } from "./seed";

type Ids = Awaited<ReturnType<typeof seedFixtures>>;
type Seeded = Ids & { alpha: Id<"teams">; bravo: Id<"teams">; ghosts: Id<"teams">; owls: number };

// Both fixtures with the 2026 one at `status`. Beside Night Owls, whose fixture
// rows give it some total `owls`, 'Alpha' and 'bravo' each get Adjustments to
// `owls + 10`, and a soft-deleted 'Ghosts' outscores them all.
function seeding(status: CompetitionStatus = "active") {
  return async (t: TestBackend): Promise<Seeded> => {
    const ids = await seedFixtures(t);
    await setStatus(t, ids.c2026, status);
    await seedUser(t, "user_plain");
    const bravo = await seedTeam(t, ids.c2026, "bravo", { joinPolicy: "closed" });
    const alpha = await seedTeam(t, ids.c2026, "Alpha", { memberClerkIds: ["user_alpha_member"] });
    const ghosts = await seedTeam(t, ids.c2026, "Ghosts", { deletedAt: 5000 });
    const owls = await ledgerTotal(t, ids.team2026);
    await seedAdjustment(t, alpha, owls + 10);
    await seedAdjustment(t, bravo, owls + 10);
    await seedAdjustment(t, ghosts, Math.abs(owls) + 1000);
    return { ...ids, alpha, bravo, ghosts, owls };
  };
}

// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// everything is read from the main column.
const main = () => within(screen.getByRole("main"));
const href = (link: HTMLElement | null) => link?.getAttribute("href");

async function rows() {
  await screen.findByRole("main");
  await main().findAllByRole("listitem");
  return main().getAllByRole("listitem");
}
const names = (items: HTMLElement[]) =>
  items.map((row) => within(row).getByRole("link").textContent);

describe("the Standings page", () => {
  test("ranks the live Teams by total, ties sharing a rank and marked tied, with the gap to the row above", async () => {
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      seed: seeding(),
    });

    const items = await rows();
    expect(names(items)).toEqual(["Alpha", "bravo", "Night Owls"]);
    const [alpha, bravo, owls] = items.map((row) => within(row));
    const top = `${seeded.owls + 10} points`;

    expect(alpha!.getByText("#1")).toBeTruthy();
    expect(alpha!.getByText(top)).toBeTruthy();
    expect(alpha!.queryByText(/ to #/)).toBeNull();
    expect(alpha!.queryByText("tied")).toBeNull();
    expect(bravo!.getByText("#1")).toBeTruthy();
    expect(bravo!.getByText(top)).toBeTruthy();
    expect(bravo!.queryByText(/ to #/)).toBeNull();
    expect(bravo!.getByText("tied")).toBeTruthy();
    expect(owls!.getByText("#3")).toBeTruthy();
    expect(owls!.getByText(`${seeded.owls} points`)).toBeTruthy();
    expect(owls!.getByText("−10 to #1")).toBeTruthy();
  });

  test("each Team name links to its Team page", async () => {
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      seed: seeding(),
    });

    const [alpha, bravo, owls] = (await rows()).map((row) => within(row).getByRole("link"));
    expect(href(alpha!)).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`);
    expect(href(bravo!)).toBe(`/c/${seeded.c2026}/teams/${seeded.bravo}`);
    expect(href(owls!)).toBe(`/c/${seeded.c2026}/teams/${seeded.team2026}`);
  });

  test("opening a Team from the Standings is sent as its breakdown opened", async () => {
    const { router, seeded, telemetry } = await renderAt(
      ({ c2026 }: Seeded) => `/c/${c2026}/standings`,
      { as: "user_plain", seed: seeding() },
    );
    const breakdowns = () => sentEvents(telemetry, "standings_breakdown_opened");

    const [alpha] = await rows();
    expect(breakdowns()).toEqual([]);
    fireEvent.click(within(alpha!).getByRole("link", { name: "Alpha" }));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`),
    );
    expect(breakdowns()).toEqual([["standings_breakdown_opened", { scope: "team" }]]);
  });

  test("marks only the viewer's own Team", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      as: "user_2026_member",
      seed: seeding(),
    });

    const items = await rows();
    const marked = items.filter((row) => within(row).queryByText("Your team") !== null);
    expect(names(marked)).toEqual(["Night Owls"]);
  });

  test("signed out, no row is marked and the heading is Standings", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, { seed: seeding() });

    const items = await rows();
    expect(items).toHaveLength(3);
    expect(main().queryByText("Your team")).toBeNull();
    expect(main().getByRole("heading", { level: 1 }).textContent).toBe("Standings");
  });

  test("once the Competition has ended, the heading is Final standings", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, { seed: seeding("ended") });

    await rows();
    expect(main().getByRole("heading", { level: 1 }).textContent).toBe("Final standings");
  });

  test("a soft-deleted Team never appears", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      as: "user_2026_creator",
      seed: seeding(),
    });

    await rows();
    expect(main().queryByText("Ghosts")).toBeNull();
  });

  test("with only soft-deleted Teams shows the empty state", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/standings`, {
      seed: async (t) => {
        const ids = await seedFixtures(t);
        await t.run((ctx) => ctx.db.patch(ids.team2026, { deletedAt: 5000 }));
        return ids;
      },
    });

    await screen.findByRole("main");
    expect(
      await main().findByText(
        "No standings yet. Teams appear here, ranked by points, once they are created.",
      ),
    ).toBeTruthy();
    expect(main().queryAllByRole("listitem")).toHaveLength(0);
  });

  test("with no Teams at all shows the empty state", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/standings`, {
      seed: async (t) => {
        const ids = await seedFixtures(t);
        await t.run(async (ctx) => {
          for (const member of await ctx.db.query("teamMembers").collect())
            await ctx.db.delete(member._id);
          await ctx.db.delete(ids.team2026);
        });
        return ids;
      },
    });

    await screen.findByRole("main");
    expect(await main().findByText(/^No standings yet\./)).toBeTruthy();
  });

  test("re-ranks live as a ledger row is written, with no navigation", async () => {
    const { router, t, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      seed: seeding(),
    });
    expect(names(await rows())).toEqual(["Alpha", "bravo", "Night Owls"]);
    const path = router.state.location.pathname;

    await t.run(async (ctx) => {
      const team = (await ctx.db.get(seeded.team2026))!;
      await writeAdjustment(ctx, {
        competitionId: seeded.c2026,
        teamId: seeded.team2026,
        amount: 25,
        reason: "Late bonus.",
        createdBy: team.createdBy,
      });
    });

    await waitFor(() =>
      expect(names(main().getAllByRole("listitem"))).toEqual(["Night Owls", "Alpha", "bravo"]),
    );
    const [owls, alpha, bravo] = main()
      .getAllByRole("listitem")
      .map((row) => within(row));
    expect(owls!.getByText("#1")).toBeTruthy();
    expect(owls!.getByText(`${seeded.owls + 25} points`)).toBeTruthy();
    expect(alpha!.getByText("#2")).toBeTruthy();
    expect(alpha!.getByText("−15 to #1")).toBeTruthy();
    expect(bravo!.getByText("#2")).toBeTruthy();
    expect(bravo!.getByText("tied")).toBeTruthy();
    expect(router.state.location.pathname).toBe(path);
  });
});

describe("the pinned lead sentence", () => {
  test("tells a Player where their Team stands and how far behind the Team above it is", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      as: "user_2026_member",
      seed: seeding(),
    });

    await rows();
    expect(main().getByText(/^Your team is/).textContent).toBe(
      "Your team is #3, 10 points behind bravo. Show in standings",
    );
  });

  test("a tied leader is tied with the other Team at its rank and behind no one", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      as: "user_alpha_member",
      seed: seeding(),
    });

    await rows();
    expect(main().getByText(/^Your team is/).textContent).toBe(
      "Your team is #1 (tied with bravo). Show in standings",
    );
  });

  test("a viewer with no Team gets no lead sentence", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      as: "user_plain",
      seed: seeding(),
    });

    await rows();
    expect(main().queryByText(/^Your team is/)).toBeNull();
    expect(main().queryByRole("link", { name: "Show in standings" })).toBeNull();
  });

  test("Show in standings moves focus to the Team's row", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/standings`, {
      as: "user_2026_member",
      seed: seeding(),
    });

    const owls = within((await rows())[2]!).getByRole("link", { name: "Night Owls" });
    Element.prototype.scrollIntoView = () => {};
    fireEvent.click(main().getByRole("link", { name: "Show in standings" }));
    expect(document.activeElement).toBe(owls);
  });
});
