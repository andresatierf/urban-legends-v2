import { screen, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { describe, expect, test } from "vitest";
import { renderAt } from "./renderAt";
import { seedFixtures, seedTeam, seedUser, setStatus } from "./seed";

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
});
