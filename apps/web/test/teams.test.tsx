import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { formatInstant } from "~/lib/datetime";
import { renderAt } from "./renderAt";
import { seedFixtures, seedTeam, seedUser, setStatus } from "./seed";

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;
type Seeded = Ids & { alpha: Id<"teams">; bravo: Id<"teams">; ghosts: Id<"teams"> };

// Both fixtures with the 2026 one at `status`, a Spectator `user_plain`, and
// beside Night Owls a live 'Alpha' (two members), a live closed 'bravo' and a
// soft-deleted 'Ghosts'.
function seeding(status: CompetitionStatus = "active") {
  return async (t: TestBackend): Promise<Seeded> => {
    const ids = await seedFixtures(t);
    await setStatus(t, ids.c2026, status);
    await seedUser(t, "user_plain");
    const bravo = await seedTeam(t, ids.c2026, "bravo", { joinPolicy: "closed" });
    const alpha = await seedTeam(t, ids.c2026, "Alpha", { memberClerkIds: ["user_alpha_member"] });
    const ghosts = await seedTeam(t, ids.c2026, "Ghosts", { deletedAt: 5000 });
    return { ...ids, alpha, bravo, ghosts };
  };
}

// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// everything is read from the main column.
const main = () => within(screen.getByRole("main"));
// The main column itself renders once the Competition's scope has loaded.
const mainSoon = async () => within(await screen.findByRole("main"));
async function mainHeading(name: string) {
  await screen.findByRole("heading", { level: 1, name });
  return main().getByRole("heading", { level: 1, name });
}
const href = (link: HTMLElement | null) => link?.getAttribute("href");
const TIMEZONE = "Europe/Lisbon";

function teams(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("teams").collect());
}

describe("the Teams list", () => {
  test("lists the live Teams by name, each with its Captain, head count and JoinPolicy", async () => {
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, { seed: seeding() });

    expect(await mainHeading("Teams")).toBeTruthy();
    await (await mainSoon()).findByRole("link", { name: "Alpha" });
    const rows = main().getAllByRole("listitem");
    expect(rows.map((row) => within(row).getByRole("link").textContent)).toEqual(["Alpha", "bravo", "Night Owls"]);

    const [alpha, bravo, owls] = rows.map((row) => within(row));
    expect(alpha!.getByText("Alpha Lead")).toBeTruthy();
    expect(alpha!.getByText("2 / 5")).toBeTruthy();
    expect(alpha!.getByText("Open")).toBeTruthy();
    expect(bravo!.getByText("1 / 5")).toBeTruthy();
    expect(bravo!.getByText("Invite only")).toBeTruthy();
    expect(owls!.getByText("Unnamed user")).toBeTruthy();
    expect(owls!.getByText("2 / 5")).toBeTruthy();
    expect(owls!.getByText("Open")).toBeTruthy();

    expect(href(alpha!.getByRole("link"))).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`);
    expect(href(owls!.getByRole("link"))).toBe(`/c/${seeded.c2026}/teams/${seeded.team2026}`);
  });

  test("a Spectator in registration gets the Create a Team link", async () => {
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: seeding("registration"),
    });

    const create = await (await mainSoon()).findByRole("link", { name: "Create a Team" });
    expect(href(create)).toBe(`/c/${seeded.c2026}/teams/new`);
  });

  const noCreate: [string, CompetitionStatus][] = [
    ["user_2026_member", "registration"],
    ["user_plain", "active"],
  ];
  for (const [as, status] of noCreate) {
    test(`${as} in ${status} gets no Create a Team link`, async () => {
      await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, { as, seed: seeding(status) });

      await (await mainSoon()).findByRole("link", { name: "Night Owls" });
      expect(main().queryByRole("link", { name: "Create a Team" })).toBeNull();
    });
  }

  test("the Competition manager also sees the deleted Teams, after the live ones", async () => {
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_2026_creator",
      seed: seeding(),
    });

    const deleted = await (await mainSoon()).findByRole("heading", { level: 2, name: "Deleted" });
    const owls = main().getByRole("link", { name: "Night Owls" });
    expect(owls.compareDocumentPosition(deleted) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const ghosts = main().getByRole("link", { name: "Ghosts" });
    expect(deleted.compareDocumentPosition(ghosts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(href(ghosts)).toBe(`/c/${seeded.c2026}/teams/${seeded.ghosts}`);
  });

  for (const as of ["user_2026_member", null]) {
    test(`hides the deleted Teams from ${as ?? "signed out"}`, async () => {
      await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, { as, seed: seeding() });

      await (await mainSoon()).findByRole("link", { name: "Night Owls" });
      expect(main().queryByRole("heading", { name: "Deleted" })).toBeNull();
      expect(main().queryByText("Ghosts")).toBeNull();
    });
  }

  test("with no live Teams shows the empty state", async () => {
    await renderAt(({ c2026 }: Ids) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: async (t) => {
        const ids = await seedFixtures(t);
        await setStatus(t, ids.c2026, "registration");
        await seedUser(t, "user_plain");
        await t.run(async (ctx) => {
          for (const member of await ctx.db.query("teamMembers").collect()) await ctx.db.delete(member._id);
          await ctx.db.patch(ids.team2026, { deletedAt: 5000 });
        });
        return ids;
      },
    });

    expect(await (await mainSoon()).findByRole("heading", { name: "No teams yet" })).toBeTruthy();
    expect(main().getByRole("link", { name: "Create a Team" })).toBeTruthy();
  });
});

describe("creating a Team", () => {
  async function openForm(status: CompetitionStatus = "registration") {
    const rendered = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams/new`, {
      as: "user_plain",
      seed: seeding(status),
    });
    await mainHeading("New team");
    return rendered;
  }
  const fill = (name: string) => fireEvent.change(main().getByLabelText("Name"), { target: { value: name } });
  const submit = () => fireEvent.click(main().getByRole("button", { name: "Create team" }));

  test("an open Team lands on its page, with the creator as its Captain", async () => {
    const { router, t, seeded } = await openForm();

    expect((main().getByRole("radio", { name: "Open" }) as HTMLInputElement).checked).toBe(true);
    fill("  Early Birds  ");
    submit();

    let created: Awaited<ReturnType<typeof teams>>[number] | undefined;
    await waitFor(async () => {
      created = (await teams(t)).find((team) => team.name === "Early Birds");
      expect(created).toBeDefined();
    });
    expect(created!.joinPolicy).toBe("open");
    const captain = await t.run(async (ctx) => {
      const [member] = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", created!._id))
        .collect();
      return { role: member?.role, user: member && (await ctx.db.get(member.userId)) };
    });
    expect(captain).toMatchObject({ role: "captain", user: { clerkUserId: "user_plain" } });

    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${created!._id}`));
    expect(await mainHeading("Early Birds")).toBeTruthy();
    const [row] = await (await mainSoon()).findAllByRole("listitem");
    expect(within(row!).getByText("Sam")).toBeTruthy();
    expect(within(row!).getByText("Captain")).toBeTruthy();
  });

  for (const [what, name] of [
    ["a blank name", "   "],
    ["a 41-character name", "x".repeat(41)],
  ] as const) {
    test(`${what} is refused inline without calling the server`, async () => {
      const { router, t, seeded } = await openForm();
      const before = await teams(t);

      fill(name);
      submit();

      expect((await (await mainSoon()).findByRole("alert")).textContent).toBe("A team name needs 1 to 40 characters.");
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/new`);
      expect(await teams(t)).toEqual(before);
    });
  }

  test("a name another live Team holds, in another case, is a toast", async () => {
    const { router, t, seeded } = await openForm();
    const before = await teams(t);

    fill("night owls");
    submit();

    expect(await screen.findByText("That name is already taken.")).toBeTruthy();
    expect(main().queryByRole("alert")).toBeNull();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/new`);
    expect(await teams(t)).toEqual(before);
  });

  test("signed out goes to sign-in, remembering the path", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams/new`, {
      seed: seeding("registration"),
    });

    await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
    expect(router.state.location.search).toEqual({ redirect: `/c/${seeded.c2026}/teams/new` });
  });

  test("a Player lands on their own Team", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams/new`, {
      as: "user_2026_member",
      seed: seeding("registration"),
    });

    expect(await mainHeading("Night Owls")).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${seeded.team2026}`);
  });

  test("a Spectator outside registration lands on the Teams list", async () => {
    const { router, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams/new`, {
      as: "user_plain",
      seed: seeding("active"),
    });

    expect(await mainHeading("Teams")).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams`);
  });
});

describe("the Team page", () => {
  test("lists the live roster Captain first, each with when they joined", async () => {
    await renderAt(({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}`, { seed: seeding() });

    expect(await mainHeading("Alpha")).toBeTruthy();
    expect(main().getByText("2 / 5")).toBeTruthy();
    expect(main().getByText("Open")).toBeTruthy();
    const [captain, member] = main()
      .getAllByRole("listitem")
      .map((row) => within(row));
    expect(captain!.getByText("Alpha Lead")).toBeTruthy();
    expect(captain!.getByText("Captain")).toBeTruthy();
    expect(captain!.getByText(`Joined ${formatInstant(1000, TIMEZONE)}`)).toBeTruthy();
    expect(member!.getByText("Sam")).toBeTruthy();
    expect(member!.queryByText("Captain")).toBeNull();
    expect(member!.getByText(`Joined ${formatInstant(1001, TIMEZONE)}`)).toBeTruthy();
  });

  for (const as of ["user_2026_member", null]) {
    test(`a deleted Team is not-found to ${as ?? "signed out"}, inside the shell`, async () => {
      await renderAt(({ c2026, ghosts }: Seeded) => `/c/${c2026}/teams/${ghosts}`, { as, seed: seeding() });

      expect(await mainHeading("Page not found")).toBeTruthy();
      expect(screen.getAllByRole("navigation", { name: "Sections" }).length).toBeGreaterThan(0);
      expect(screen.queryByText("Ghosts")).toBeNull();
    });
  }

  test("the Competition manager sees a deleted Team, flagged, with no actions", async () => {
    await renderAt(({ c2026, ghosts }: Seeded) => `/c/${c2026}/teams/${ghosts}`, {
      as: "user_2026_creator",
      seed: seeding(),
    });

    expect(await mainHeading("Ghosts")).toBeTruthy();
    expect(main().getByText("Deleted")).toBeTruthy();
    expect(main().getByText(`Deleted on ${formatInstant(5000, TIMEZONE)}`)).toBeTruthy();
    expect(main().queryAllByRole("button")).toHaveLength(0);
  });

  test("a Team of another Competition is not-found", async () => {
    await renderAt(({ c2026, team2025 }: Seeded) => `/c/${c2026}/teams/${team2025}`, { seed: seeding() });

    expect(await mainHeading("Page not found")).toBeTruthy();
    expect(main().queryByText("Night Owls")).toBeNull();
  });
});

describe("the Overview's membership card", () => {
  for (const [as, role] of [
    ["user_2026_captain", "Captain"],
    ["user_2026_member", "Member"],
  ] as const) {
    test(`${as} sees their Team as its ${role}`, async () => {
      const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, { as, seed: seeding() });

      const open = await (await mainSoon()).findByRole("link", { name: "Open team" });
      expect(href(open)).toBe(`/c/${seeded.c2026}/teams/${seeded.team2026}`);
      expect(main().getByText("Night Owls")).toBeTruthy();
      expect(main().getByText("2 / 5")).toBeTruthy();
      expect(main().getByText(role)).toBeTruthy();
    });
  }

  test("a Spectator in registration is offered to create or browse", async () => {
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, {
      as: "user_plain",
      seed: seeding("registration"),
    });

    const create = await (await mainSoon()).findByRole("link", { name: "Create a Team" });
    expect(href(create)).toBe(`/c/${seeded.c2026}/teams/new`);
    expect(href(main().getByRole("link", { name: "Browse Teams" }))).toBe(`/c/${seeded.c2026}/teams`);
  });

  test("a Spectator in active gets the read-only line and neither card", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, { as: "user_plain", seed: seeding() });

    expect(await (await mainSoon()).findByText("Registration is closed: you are following this competition.")).toBeTruthy();
    expect(main().queryByRole("link", { name: "Create a Team" })).toBeNull();
    expect(main().queryByRole("link", { name: "Open team" })).toBeNull();
  });
});
