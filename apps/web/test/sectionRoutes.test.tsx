import { screen, waitFor, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { describe, expect, test } from "vitest";
import { renderAt } from "./renderAt";
import { makeDraft, seedAdmin, seedFixtures, seedOrganizer, seedReviewer } from "./seed";

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

// Both fixtures, then `extra` (a draft, a role) before the first render.
function seeding(extra?: (t: TestBackend, ids: Ids) => Promise<unknown> | void) {
  return async (t: TestBackend) => {
    const ids = await seedFixtures(t);
    await extra?.(t, ids);
    return ids;
  };
}

const FORBIDDEN = "You can't open this page";
// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// headings are read from the main column.
const main = () => within(screen.getByRole("main"));
async function mainHeading(name: string) {
  await screen.findByRole("heading", { level: 1, name });
  return main().getByRole("heading", { level: 1, name });
}
const noSections = () => expect(screen.queryByRole("navigation", { name: "Sections" })).toBeNull();

describe("signed out", () => {
  const publicPaths: [string, (c: string) => string][] = [
    ["Urban Legends 2026", (c) => `/c/${c}`],
    ["Standings", (c) => `/c/${c}/standings`],
    ["Teams", (c) => `/c/${c}/teams`],
    ["Missions", (c) => `/c/${c}/missions`],
  ];
  for (const [heading, path] of publicPaths) {
    test(`${path(":id")} stays public`, async () => {
      const { router, seeded } = await renderAt(({ c2026 }: Ids) => path(c2026), {
        seed: seeding(),
      });

      expect(await mainHeading(heading)).toBeTruthy();
      expect(router.state.location.pathname).toBe(path(seeded.c2026));
    });
  }

  const signedInPaths = [
    (c: string) => `/c/${c}/entries`,
    (c: string) => `/c/${c}/review/claims`,
    (c: string) => `/c/${c}/manage`,
  ];
  for (const path of signedInPaths) {
    test(`${path(":id")} goes to sign-in, remembering the path`, async () => {
      const { router, seeded } = await renderAt(({ c2026 }: Ids) => path(c2026), {
        seed: seeding(),
      });

      await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
      expect(router.state.location.search).toEqual({ redirect: path(seeded.c2026) });
    });
  }
});

describe("Review and Manage", () => {
  for (const path of ["review/entries", "manage/ledger"]) {
    test(`a Player is refused ${path}, inside the shell`, async () => {
      await renderAt(({ c2026 }: Ids) => `/c/${c2026}/${path}`, {
        as: "user_2026_member",
        seed: seeding(),
      });

      expect(await mainHeading(FORBIDDEN)).toBeTruthy();
      expect(screen.getByRole("navigation", { name: "Sections" })).toBeTruthy();
    });
  }

  test("a Reviewer opens Review", async () => {
    const reviewer = seeding((t, { c2026 }) => seedReviewer(t, c2026));
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/review/entries`, {
      as: "user_reviewer",
      seed: reviewer,
    });
    expect(await mainHeading("Review entries")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: FORBIDDEN })).toBeNull();
  });

  test("a Reviewer is refused Manage", async () => {
    const reviewer = seeding((t, { c2026 }) => seedReviewer(t, c2026));
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/manage/ledger`, {
      as: "user_reviewer",
      seed: reviewer,
    });
    expect(await mainHeading(FORBIDDEN)).toBeTruthy();
  });

  const managers: [string, (t: TestBackend, ids: Ids) => Promise<unknown> | void][] = [
    ["user_2026_creator", () => {}],
    ["user_admin", seedAdmin],
  ];
  for (const [as, extra] of managers) {
    for (const [path, heading] of [
      ["review/entries", "Review entries"],
      ["manage/ledger", "Ledger"],
    ] as const) {
      test(`${as} opens ${path}`, async () => {
        await renderAt(({ c2026 }: Ids) => `/c/${c2026}/${path}`, { as, seed: seeding(extra) });

        expect(await mainHeading(heading)).toBeTruthy();
        expect(screen.queryByRole("heading", { name: FORBIDDEN })).toBeNull();
      });
    }
  }

  test("/review lands on Review's Entries", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/review`, {
      as: "user_2026_creator",
      seed: seeding(),
    });

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/review/entries`),
    );
  });
});

describe("Entries", () => {
  test("a Spectator is sent to the Overview", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/entries`, {
      as: "user_2026_requester",
      seed: seeding(),
    });

    expect(await mainHeading("Urban Legends 2026")).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}`);
  });

  test("a Player stays on it", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/entries`, {
      as: "user_2026_member",
      seed: seeding(),
    });

    expect(await mainHeading("Entries")).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/entries`);
  });
});

describe("a draft", () => {
  const draft = seeding((t, { c2026 }) => makeDraft(t, c2026));

  const cases: [string | null, string][] = [
    ["user_2026_member", "manage"],
    [null, "entries"],
  ];
  for (const [as, path] of cases) {
    test(`/${path} is not-found, never forbidden (${as ?? "signed out"})`, async () => {
      const { router, seeded } = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/${path}`, {
        as,
        seed: draft,
      });

      expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
      expect(screen.queryByRole("heading", { name: FORBIDDEN })).toBeNull();
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/${path}`);
    });
  }
});

describe("outside a Competition", () => {
  const cases: [string, string, (t: TestBackend, ids: Ids) => Promise<unknown> | void, string][] = [
    ["/admin/users", "user_organizer", seedOrganizer, FORBIDDEN],
    ["/admin/users", "user_2026_member", () => {}, FORBIDDEN],
    ["/admin/users", "user_admin", seedAdmin, "Users"],
    ["/competitions/new", "user_2026_member", () => {}, FORBIDDEN],
    ["/competitions/new", "user_organizer", seedOrganizer, "New competition"],
    ["/inbox", "user_2026_requester", () => {}, "Inbox"],
  ];
  for (const [path, as, extra, heading] of cases) {
    test(`${path} as ${as} shows ${heading}, in a shell with no sections`, async () => {
      await renderAt(path, { as, seed: seeding(extra) });

      expect(await mainHeading(heading)).toBeTruthy();
      noSections();
    });
  }

  test("/inbox signed out goes to sign-in", async () => {
    const { router } = await renderAt("/inbox", { seed: seeding() });

    await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
    expect(router.state.location.search).toEqual({ redirect: "/inbox" });
  });
});
