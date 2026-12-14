import { act, fireEvent, screen, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { describe, expect, test, vi } from "vitest";
import { renderAt } from "./renderAt";
import { ledgerTotal, seedAdjustment, seedFixtures, seedTeam, seedUser, setStatus } from "./seed";

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

// Both fixtures with the 2026 one at `status`, and a signed-in User on no Team.
function seeding(status: CompetitionStatus) {
  return async (t: TestBackend): Promise<Ids> => {
    const ids = await seedFixtures(t);
    await setStatus(t, ids.c2026, status);
    await seedUser(t, "user_plain");
    return ids;
  };
}

// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// everything is read from the main column.
const main = () => within(screen.getByRole("main"));
const overview = async () => {
  await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" });
  return main();
};

const VIEWERS = [
  ["a Player", "user_2026_member"],
  ["a Spectator", "user_plain"],
  ["a Competition manager", "user_2026_creator"],
] as const;

describe("the Overview's Points over time section", () => {
  for (const status of ["active", "ended"] as const) {
    for (const [who, as] of VIEWERS) {
      test(`charts an ${status} Competition's points for ${who}`, async () => {
        await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, { as, seed: seeding(status) });

        const section = await (await overview()).findByRole("region", { name: "Points over time" });
        expect(await within(section).findByRole("img")).toBeTruthy();
        expect(within(section).queryByText("No points yet")).toBeNull();
      });
    }
  }

  test("is absent while registration is open", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, {
      as: "user_2026_member",
      seed: seeding("registration"),
    });

    expect((await overview()).queryByRole("region", { name: "Points over time" })).toBeNull();
  });

  test("is absent from a draft its manager may see", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, {
      as: "user_2026_creator",
      seed: seeding("draft"),
    });

    expect((await overview()).queryByRole("region", { name: "Points over time" })).toBeNull();
  });

  test("an active Competition with an empty Ledger shows No points yet and no chart", async () => {
    await renderAt(({ quiet }: { quiet: string }) => `/c/${quiet}`, {
      seed: async (t) => {
        const { c2026 } = await seedFixtures(t);
        const quiet = await t.run(async (ctx) => {
          const { _id, _creationTime, ...fixture } = (await ctx.db.get(c2026))!;
          return ctx.db.insert("competitions", { ...fixture, name: "Quiet Run" });
        });
        await seedTeam(t, quiet, "Alpha");
        return { quiet };
      },
    });

    await screen.findByRole("heading", { level: 1, name: "Quiet Run" });
    const section = main().getByRole("region", { name: "Points over time" });
    expect(await within(section).findByText("No points yet")).toBeTruthy();
    expect(within(section).queryByRole("img")).toBeNull();
  });

  describe("emphasis", () => {
    type Rivals = Ids & { owls: number; alpha: number };

    // Night Owls plus Alpha, which outscores them by 10: the tooltip's order is
    // then Alpha first.
    const rivals = async (t: TestBackend): Promise<Rivals> => {
      const ids = await seeding("active")(t);
      const owls = await ledgerTotal(t, ids.team2026);
      const alphaId = await seedTeam(t, ids.c2026, "Alpha");
      await seedAdjustment(t, alphaId, owls + 10);
      return { ...ids, owls, alpha: owls + 10 };
    };

    // The chart, focused from the keyboard on its first point, and its
    // tooltip's announced text.
    const focusChart = async () => {
      const section = await (await overview()).findByRole("region", { name: "Points over time" });
      const chart = await within(section).findByRole("img");
      await act(async () => chart.focus());
      await press(chart, "Home");
      const tip = await within(section).findByRole("status");
      return { chart, announced: () => tip.getAttribute("aria-label") ?? "" };
    };

    test("labels a Player's own Team line with its name and total, and marks it in the tooltip", async () => {
      const { seeded } = await renderAt(({ c2026 }: Rivals) => `/c/${c2026}`, {
        as: "user_2026_member",
        seed: rivals,
      });
      const { owls, alpha } = seeded as Rivals;

      const { chart, announced } = await focusChart();
      expect(within(chart).getByText(`Night Owls ${owls}`)).toBeTruthy();
      // The last day, where every Team's total is its Standings total.
      await press(chart, "End");
      await waitForTip(announced, "Night Owls");
      const rows = announced().split("\n").slice(1);
      expect(rows).toEqual([`Alpha: ${alpha}`, `Night Owls (your team): ${owls}`]);
    });

    test("names the focused Team in the tooltip", async () => {
      await renderAt(({ c2026 }: Rivals) => `/c/${c2026}`, {
        as: "user_2026_member",
        seed: rivals,
      });

      const { chart, announced } = await focusChart();
      await waitForTip(announced, "Alpha");
      const first = announced().split("\n")[0]!;
      await press(chart, "End");
      const last = announced().split("\n")[0]!;
      // Home and End land on different Teams' points; each heads the tooltip.
      const teams = [first, last].map((title) => title.split(",")[0] ?? "");
      expect(teams.sort((a, b) => a.localeCompare(b))).toEqual(["Alpha", "Night Owls"]);
    });

    for (const [who, as] of VIEWERS.slice(1)) {
      test(`emphasises no Team for ${who}`, async () => {
        await renderAt(({ c2026 }: Rivals) => `/c/${c2026}`, { as, seed: rivals });

        const { chart, announced } = await focusChart();
        await waitForTip(announced, "Night Owls");
        expect(announced()).not.toContain("your team");
        expect(within(chart).queryByText(/^Night Owls \d/)).toBeNull();
      });
    }
  });
});

async function press(chart: HTMLElement, key: string) {
  await act(async () => {
    fireEvent.keyDown(chart, { key });
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
}

// The tooltip's label fills in once the focused point settles.
async function waitForTip(announced: () => string, text: string) {
  await vi.waitFor(() => expect(announced()).toContain(text));
}
