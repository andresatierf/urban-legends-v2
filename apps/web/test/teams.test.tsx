import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { type FunctionReference, getFunctionName } from "convex/server";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { formatInstant } from "~/lib/datetime";
import { checkedOf, expectInvalidFocus } from "./controls";
import { renderAt } from "./renderAt";
import { expectPageForm } from "./forms";
import {
  ledgerTotal,
  seedAdjustment,
  seedFixtures,
  seedFormerMember,
  seedTeam,
  seedUser,
  setStatus,
} from "./seed";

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
    const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      seed: seeding(),
    });

    expect(await mainHeading("Teams")).toBeTruthy();
    await (await mainSoon()).findByRole("link", { name: "Alpha" });
    const rows = main().getAllByRole("listitem");
    expect(rows.map((row) => within(row).getByRole("link").textContent)).toEqual([
      "Alpha",
      "bravo",
      "Night Owls",
    ]);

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
          for (const member of await ctx.db.query("teamMembers").collect())
            await ctx.db.delete(member._id);
          await ctx.db.patch(ids.team2026, { deletedAt: 5000 });
        });
        return ids;
      },
    });

    expect(
      await (await mainSoon()).findByText("No teams yet. Teams appear here as they are created."),
    ).toBeTruthy();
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
  const fill = (name: string) =>
    fireEvent.change(main().getByLabelText("Name"), { target: { value: name } });
  const submit = () => fireEvent.click(main().getByRole("button", { name: "Create team" }));

  test("is a page form: one Team section, then Create team and Cancel", async () => {
    const { seeded } = await openForm();

    expectPageForm({
      title: "New team · Urban Legends 2026 · Urban Legends",
      sections: ["Team"],
      submit: "Create team",
      cancel: `/c/${seeded.c2026}/teams`,
    });
  });

  test("an open Team lands on its page, with the creator as its Captain", async () => {
    const { router, t, seeded } = await openForm();

    expect(checkedOf(main().getByRole("radio", { name: "Open" }))).toBe(true);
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

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${created!._id}`),
    );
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

      const field = (await mainSoon()).getByLabelText("Name");
      await waitFor(() => expectInvalidFocus(field, "A team name needs 1 to 40 characters."));
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/new`);
      expect(await teams(t)).toEqual(before);
    });
  }

  test("a name another live Team holds, in another case, is an alert that takes focus", async () => {
    const { router, t, seeded } = await openForm();
    const before = await teams(t);

    fill("night owls");
    submit();

    const alert = await main().findByRole("alert");
    expect(alert.textContent).toBe("That name is already taken.");
    await waitFor(() => expect(document.activeElement).toBe(alert));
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
  test("arriving from the Teams list focuses its h1, which stays focused as the Team loads", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, { seed: seeding() });
    const link = await (await mainSoon()).findByRole("link", { name: "Alpha" });
    link.focus();
    fireEvent.click(link);

    const heading = await screen.findByRole("heading", { level: 1, name: "Alpha" });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(main().getByRole("link", { name: "Teams" })).toBeTruthy();
  });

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
      await renderAt(({ c2026, ghosts }: Seeded) => `/c/${c2026}/teams/${ghosts}`, {
        as,
        seed: seeding(),
      });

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
    await renderAt(({ c2026, team2025 }: Seeded) => `/c/${c2026}/teams/${team2025}`, {
      seed: seeding(),
    });

    expect(await mainHeading("Page not found")).toBeTruthy();
    expect(main().queryByText("Night Owls")).toBeNull();
  });
});

describe("the Team page's points", () => {
  // Alpha's total split every way it can be: its Captain +20, its member Sam +5,
  // a former member Rui +7, a Team-wide +30, and a former member Zé with none.
  function breakdown() {
    return async (t: TestBackend) => {
      const seeded = await seeding()(t);
      const [captain, sam] = await t.run(async (ctx) =>
        (
          await ctx.db
            .query("teamMembers")
            .withIndex("by_team", (q) => q.eq("teamId", seeded.alpha))
            .collect()
        ).map((stint) => stint.userId),
      );
      const rui = await seedFormerMember(t, seeded.alpha, "user_rui", { firstName: "Rui" });
      await seedFormerMember(t, seeded.alpha, "user_ze", { firstName: "Zé" });
      await seedAdjustment(t, seeded.alpha, 20, captain);
      await seedAdjustment(t, seeded.alpha, 5, sam);
      await seedAdjustment(t, seeded.alpha, 7, rui);
      await seedAdjustment(t, seeded.alpha, 30);
      return seeded;
    };
  }
  const points = (text: string | null | undefined) =>
    Number(/^(-?\d+) points?$/.exec(text ?? "")?.[1]);

  test("breaks the total down by member, former member and Team award", async () => {
    const { t, seeded } = await renderAt(
      ({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}`,
      {
        seed: breakdown(),
      },
    );

    expect(await mainHeading("Alpha")).toBeTruthy();
    expect(await main().findByText("62 points")).toBeTruthy();
    const owls = await ledgerTotal(t, seeded.team2026);
    expect(main().getByText(`#${owls > 62 ? 2 : 1}`)).toBeTruthy();

    const [captain, member, ...rest] = main()
      .getAllByRole("listitem")
      .map((row) => within(row));
    expect(captain!.getByText("Alpha Lead")).toBeTruthy();
    expect(captain!.getByText("20 points")).toBeTruthy();
    expect(member!.getByText("Sam")).toBeTruthy();
    expect(member!.getByText("5 points")).toBeTruthy();

    const former = within(main().getByRole("region", { name: "Former members" }));
    const [rui, ...others] = former.getAllByRole("listitem");
    expect(others).toHaveLength(0);
    expect(rest).toHaveLength(1);
    expect(within(rui!).getByText("Rui")).toBeTruthy();
    expect(within(rui!).getByText("7 points")).toBeTruthy();
    expect(main().queryByText("Zé")).toBeNull();

    // The sum line explains the total: members' points (former ones included) plus Team awards.
    const sum = main().getByText("32 from members + 30 in Team awards = 62");
    expect(sum.className).toContain("text-muted-foreground");
    expect(sum.closest(".tabular-nums")).not.toBeNull();

    const shown = [
      captain!.getByText(/points$/),
      member!.getByText(/points$/),
      within(rui!).getByText(/points$/),
    ].map((node) => points(node.textContent));
    expect(shown.reduce((total, amount) => total + amount, 0) + 30).toBe(62);
  });

  test("with no former member with points, has no Former members section", async () => {
    await renderAt(({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}`, { seed: seeding() });

    expect(await mainHeading("Alpha")).toBeTruthy();
    await main().findByText(/in Team awards =/);
    expect(main().queryByRole("heading", { name: "Former members" })).toBeNull();
  });

  test("links to the Team's points history, which opens inside the shell", async () => {
    const { router, seeded } = await renderAt(
      ({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}`,
      {
        seed: seeding(),
      },
    );

    const link = await (await mainSoon()).findByRole("link", { name: "Points history" });
    expect(href(link)).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}/entries`);
    fireEvent.click(link);

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/c/${seeded.c2026}/teams/${seeded.alpha}/entries`,
      ),
    );
    expect(await mainHeading("Alpha")).toBeTruthy();
    expect(screen.getAllByRole("navigation", { name: "Sections" }).length).toBeGreaterThan(0);
  });

  test("the Competition manager sees a deleted Team's total, with no rank and no actions", async () => {
    await renderAt(({ c2026, ghosts }: Seeded) => `/c/${c2026}/teams/${ghosts}`, {
      as: "user_2026_creator",
      seed: async (t) => {
        const seeded = await seeding()(t);
        // Its Captain left when it was deleted, so their 3 is a former member's.
        const captain = await t.run(async (ctx) => (await ctx.db.get(seeded.ghosts))!.createdBy);
        await seedAdjustment(t, seeded.ghosts, 12);
        await seedAdjustment(t, seeded.ghosts, 3, captain);
        return seeded;
      },
    });

    expect(await mainHeading("Ghosts")).toBeTruthy();
    expect(await main().findByText("15 points")).toBeTruthy();
    expect(screen.getByRole("main").textContent).not.toMatch(/#\d/);
    expect(main().queryAllByRole("button")).toHaveLength(0);
  });
});

describe("the Overview's membership card", () => {
  for (const [as, role] of [
    ["user_2026_captain", "Captain"],
    ["user_2026_member", "Member"],
  ] as const) {
    test(`${as} sees their Team as its ${role}`, async () => {
      const { seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, {
        as,
        seed: seeding(),
      });

      const open = await (await mainSoon()).findByRole("link", { name: "Open team" });
      expect(href(open)).toBe(`/c/${seeded.c2026}/teams/${seeded.team2026}`);
      expect(main().getByRole("heading", { level: 2, name: "Night Owls" })).toBeTruthy();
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
    expect(href(main().getByRole("link", { name: "Browse Teams" }))).toBe(
      `/c/${seeded.c2026}/teams`,
    );
  });

  test("a Spectator in active gets the read-only line and neither card", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, { as: "user_plain", seed: seeding() });

    expect(
      await (
        await mainSoon()
      ).findByText("Registration is closed: you are following this competition."),
    ).toBeTruthy();
    expect(main().queryByRole("link", { name: "Create a Team" })).toBeNull();
    expect(main().queryByRole("link", { name: "Open team" })).toBeNull();
  });
});

describe("the Overview's Team card points", () => {
  test("shows the Team's rank and total beside its head count and role", async () => {
    const { t, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, {
      as: "user_2026_captain",
      seed: seeding(),
    });

    await (await mainSoon()).findByRole("link", { name: "Open team" });
    const { rows } = await t.query(api.standings.forCompetition, { competitionId: seeded.c2026 });
    const rank = rows.find((row) => row.teamId === seeded.team2026)!.rank;
    const total = await ledgerTotal(t, seeded.team2026);

    expect(await main().findByText(`#${rank}`)).toBeTruthy();
    expect(main().getByText(`${total} points`)).toBeTruthy();
    expect(main().getByText("2 / 5")).toBeTruthy();
    expect(main().getByText("Captain")).toBeTruthy();
  });
});

describe("Team page actions", () => {
  const dialog = (role: "alertdialog" | "dialog", name: string) =>
    screen.findByRole(role, { name });
  const dialogClosed = (role: "alertdialog" | "dialog" = "alertdialog") =>
    waitFor(() => expect(screen.queryByRole(role)).toBeNull());
  const called = (mutation: { mock: { calls: unknown[][] } }) =>
    mutation.mock.calls.map(([reference]) =>
      getFunctionName(reference as FunctionReference<"mutation">),
    );

  async function openTeam(
    as: string | null,
    team: (seeded: Seeded) => Id<"teams">,
    status: CompetitionStatus = "active",
    name?: string,
  ) {
    const rendered = await renderAt(
      (seeded: Seeded) => `/c/${seeded.c2026}/teams/${team(seeded)}`,
      {
        as,
        seed: seeding(status),
      },
    );
    await mainHeading(name ?? (await teamName(rendered.t, team(rendered.seeded))));
    return rendered;
  }
  const teamName = (t: TestBackend, teamId: Id<"teams">) =>
    t.run(async (ctx) => (await ctx.db.get(teamId))?.name ?? "");
  const stintOf = (t: TestBackend, teamId: Id<"teams">, clerkUserId: string) =>
    t.run(async (ctx) => {
      const user = await ctx.db
        .query("users")
        .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
        .unique();
      const stints = await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect();
      return { user, stint: stints.find((stint) => stint.userId === user?._id) };
    });
  const rowOf = (name: string) =>
    within(
      main()
        .getAllByRole("listitem")
        .find((row) => within(row).queryByText(name) !== null)!,
    );

  test("a member leaves after confirming, and the page becomes the public view", async () => {
    const { t, router, seeded } = await openTeam("user_alpha_member", (s) => s.alpha);

    fireEvent.click(main().getByRole("button", { name: "Leave team" }));
    const confirm = within(await dialog("alertdialog", "Leave Alpha?"));
    fireEvent.click(confirm.getByRole("button", { name: "Leave team" }));

    await waitFor(async () =>
      expect((await stintOf(t, seeded.alpha, "user_alpha_member")).stint?.leftAt).toBeDefined(),
    );
    await dialogClosed();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`);
    expect(await mainHeading("Alpha")).toBeTruthy();
    expect(await main().findByText("1 / 5")).toBeTruthy();
    await waitFor(() => expect(main().queryByRole("button", { name: "Leave team" })).toBeNull());
    await waitFor(() => expect(screen.queryAllByRole("link", { name: "My team" })).toHaveLength(0));
    expect(screen.queryAllByRole("link", { name: "Entries" })).toHaveLength(0);
  });

  test("cancelling the leave writes nothing", async () => {
    const { t, seeded, mutation } = await openTeam("user_alpha_member", (s) => s.alpha);

    fireEvent.click(main().getByRole("button", { name: "Leave team" }));
    fireEvent.click(
      within(await dialog("alertdialog", "Leave Alpha?")).getByRole("button", { name: "Cancel" }),
    );

    await dialogClosed();
    expect((await stintOf(t, seeded.alpha, "user_alpha_member")).stint?.leftAt).toBeUndefined();
    expect(called(mutation)).not.toContain("teams:leave");
  });

  test("a Captain with members must transfer first: Leave is disabled, with the hint", async () => {
    await openTeam("user_2026_captain", (s) => s.team2026);

    const leave = main().getByRole("button", { name: "Leave team" }) as HTMLButtonElement;
    // Disabled with a reason: focusable and inert (docs/design/accessibility-web.md#forms).
    expect(leave.getAttribute("aria-disabled")).toBe("true");
    expect(leave.disabled).toBe(false);
    const hint = main().getByText("Transfer captaincy first");
    expect(leave.getAttribute("aria-describedby")).toBe(hint.id);
    fireEvent.click(leave);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  test("a solo Captain leaves and disbands, and the Team is then not found", async () => {
    const { t, router, seeded } = await openTeam("user_bravo_captain", (s) => s.bravo);

    fireEvent.click(main().getByRole("button", { name: "Leave and disband" }));
    const confirm = within(await dialog("alertdialog", "Leave and disband bravo?"));
    expect(confirm.getByText(/deletes the Team and frees its name/)).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Leave and disband" }));

    expect(await mainHeading("Page not found")).toBeTruthy();
    const { user } = await stintOf(t, seeded.bravo, "user_bravo_captain");
    const bravo = await t.run((ctx) => ctx.db.get(seeded.bravo));
    expect(bravo?.deletedAt).toBeDefined();
    expect(bravo?.deletedBy).toBe(user?._id);
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${seeded.bravo}`);
    expect(screen.getAllByRole("navigation", { name: "Sections" }).length).toBeGreaterThan(0);
  });

  test("the Captain gets a menu on every row but their own", async () => {
    await openTeam("user_Alpha_captain", (s) => s.alpha);

    expect(rowOf("Alpha Lead").queryByRole("button", { name: /^Actions for/ })).toBeNull();
    fireEvent.click(rowOf("Sam").getByRole("button", { name: "Actions for Sam" }));
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Transfer captaincy", "Remove"]);
  });

  for (const as of ["user_2026_member", null]) {
    test(`${as ?? "signed out"} gets no row menus`, async () => {
      await openTeam(as, (s) => s.alpha);

      expect(main().queryAllByRole("button", { name: /^Actions for/ })).toHaveLength(0);
    });
  }

  async function pick(name: string, item: string) {
    fireEvent.click(rowOf(name).getByRole("button", { name: `Actions for ${name}` }));
    fireEvent.click(await screen.findByRole("menuitem", { name: item }));
  }

  test("the Captain hands the captaincy to a member, and loses the Captain's controls", async () => {
    const { t, seeded } = await openTeam("user_Alpha_captain", (s) => s.alpha);

    await pick("Sam", "Transfer captaincy");
    const confirm = within(await dialog("alertdialog", "Make Sam the Captain?"));
    fireEvent.click(confirm.getByRole("button", { name: "Transfer captaincy" }));

    await waitFor(async () =>
      expect((await stintOf(t, seeded.alpha, "user_alpha_member")).stint?.role).toBe("captain"),
    );
    expect((await stintOf(t, seeded.alpha, "user_Alpha_captain")).stint?.role).toBe("member");
    await dialogClosed();
    await waitFor(() => expect(rowOf("Sam").queryByText("Captain")).not.toBeNull());
    expect(main().queryAllByRole("button", { name: /^Actions for/ })).toHaveLength(0);
    expect(main().queryByRole("button", { name: "Edit team" })).toBeNull();
  });

  test("the Captain removes a member", async () => {
    const { t, seeded } = await openTeam("user_Alpha_captain", (s) => s.alpha);

    await pick("Sam", "Remove");
    const confirm = within(await dialog("alertdialog", "Remove Sam from the Team?"));
    fireEvent.click(confirm.getByRole("button", { name: "Remove" }));

    await waitFor(async () =>
      expect((await stintOf(t, seeded.alpha, "user_alpha_member")).stint?.leftAt).toBeDefined(),
    );
    await dialogClosed();
    expect(await main().findByText("1 / 5")).toBeTruthy();
    expect(
      main()
        .getAllByRole("listitem")
        .map((row) => within(row).queryByText("Alpha Lead") !== null),
    ).toEqual([true]);
  });

  async function openEdit() {
    fireEvent.click(main().getByRole("button", { name: "Edit team" }));
    return within(await dialog("dialog", "Edit team"));
  }

  test("the Captain renames the Team and makes it invite only", async () => {
    const { t, seeded } = await openTeam("user_Alpha_captain", (s) => s.alpha);

    const edit = await openEdit();
    expect((edit.getByLabelText("Name") as HTMLInputElement).value).toBe("Alpha");
    expect(checkedOf(edit.getByRole("radio", { name: "Open" }))).toBe(true);
    fireEvent.change(edit.getByLabelText("Name"), { target: { value: "Alpha Prime" } });
    fireEvent.click(edit.getByRole("radio", { name: "Invite only" }));
    fireEvent.click(edit.getByRole("button", { name: "Save" }));

    await dialogClosed("dialog");
    const alpha = await t.run((ctx) => ctx.db.get(seeded.alpha));
    expect(alpha).toMatchObject({ name: "Alpha Prime", joinPolicy: "closed" });
    expect(await mainHeading("Alpha Prime")).toBeTruthy();
  });

  test("a blank name is refused inline without calling the server", async () => {
    const { mutation } = await openTeam("user_Alpha_captain", (s) => s.alpha);

    const edit = await openEdit();
    fireEvent.change(edit.getByLabelText("Name"), { target: { value: "   " } });
    fireEvent.click(edit.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expectInvalidFocus(edit.getByLabelText("Name"), "A team name needs 1 to 40 characters."),
    );
    expect(called(mutation)).not.toContain("teams:update");
  });

  test("a taken name is an alert in the dialog, which stays open", async () => {
    const { t, seeded } = await openTeam("user_Alpha_captain", (s) => s.alpha);

    const edit = await openEdit();
    fireEvent.change(edit.getByLabelText("Name"), { target: { value: "night owls" } });
    fireEvent.click(edit.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("That name is already taken.")).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "Edit team" })).toBeTruthy();
    expect(await teamName(t, seeded.alpha)).toBe("Alpha");
  });

  test("a Competition manager soft-deletes a Team, which stays on screen flagged", async () => {
    const { t, seeded } = await openTeam("user_2026_creator", (s) => s.alpha);
    expect(main().queryByRole("button", { name: "Leave team" })).toBeNull();

    fireEvent.click(main().getByRole("button", { name: "Delete team" }));
    const confirm = within(await dialog("alertdialog", "Delete Alpha?"));
    fireEvent.click(confirm.getByRole("button", { name: "Delete team" }));

    await dialogClosed();
    expect(await main().findByText("Deleted")).toBeTruthy();
    const manager = await t.run((ctx) =>
      ctx.db
        .query("users")
        .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", "user_2026_creator"))
        .unique(),
    );
    const alpha = await t.run((ctx) => ctx.db.get(seeded.alpha));
    expect(alpha?.deletedAt).toBeDefined();
    expect(alpha?.deletedBy).toBe(manager?._id);
    expect(main().getByRole("heading", { level: 1, name: "Alpha" })).toBeTruthy();
    expect(
      main().getByText(`Deleted on ${formatInstant(alpha!.deletedAt!, TIMEZONE)}`),
    ).toBeTruthy();
    expect(main().queryByRole("button", { name: "Delete team" })).toBeNull();
  });

  test("a member gets no Delete team", async () => {
    await openTeam("user_2026_member", (s) => s.alpha);

    expect(main().queryByRole("button", { name: "Delete team" })).toBeNull();
  });

  for (const [what, as, button, title] of [
    ["soft-delete", "user_2026_creator", "Delete team", "Delete Alpha?"],
    ["leave", "user_alpha_member", "Leave team", "Leave Alpha?"],
  ] as const) {
    test(`a refused ${what} stays in the confirm, which stays open`, async () => {
      const { t, seeded, mutation } = await openTeam(as, (s) => s.alpha);

      fireEvent.click(main().getByRole("button", { name: button }));
      const confirm = within(await dialog("alertdialog", title));
      mutation.mockImplementationOnce(async () => {
        throw new ConvexError({ code: "competitionEnded" });
      });
      fireEvent.click(confirm.getByRole("button", { name: button }));

      expect((await confirm.findByRole("alert")).textContent).toBe(
        "This competition has ended and can't be changed.",
      );
      expect(screen.getByRole("alertdialog", { name: title })).toBeTruthy();
      expect((await t.run((ctx) => ctx.db.get(seeded.alpha)))?.deletedAt).toBeUndefined();
      expect((await stintOf(t, seeded.alpha, "user_alpha_member")).stint?.leftAt).toBeUndefined();
    });
  }

  for (const status of ["registration", "active"] as const) {
    test(`a member of a Team below the minimum sees how many more it needs in ${status}`, async () => {
      await openTeam("user_2026_member", (s) => s.team2026, status);

      expect(main().getByText("Below the minimum of 3: 1 more needed")).toBeTruthy();
    });
  }

  for (const [as, status] of [
    ["user_2026_member", "ended"],
    [null, "active"],
    ["user_Alpha_captain", "active"],
  ] as const) {
    test(`${as ?? "signed out"} in ${status} gets no below-minimum notice`, async () => {
      await openTeam(as, (s) => s.team2026, status);

      expect(main().queryByText(/Below the minimum/)).toBeNull();
    });
  }

  for (const as of ["user_2026_captain", "user_2026_creator"]) {
    test(`${as} gets no actions once the Competition has ended`, async () => {
      await openTeam(as, (s) => s.team2026, "ended");

      expect(main().queryAllByRole("button")).toHaveLength(0);
    });
  }

  describe("a Player removed elsewhere falls back to Spectator", () => {
    // The Captain removes Sam from another client: the write goes through `t`,
    // which re-runs every live query the page holds.
    async function removeSam(t: TestBackend, seeded: Seeded) {
      const { user } = await stintOf(t, seeded.alpha, "user_alpha_member");
      await t
        .withIdentity({ subject: "user_Alpha_captain" })
        .mutation(api.teams.removeMember, { teamId: seeded.alpha, userId: user!._id });
    }

    test("on their Team's page, which stays put as the public view", async () => {
      const { t, router, seeded } = await openTeam("user_alpha_member", (s) => s.alpha);
      expect(main().getByRole("button", { name: "Leave team" })).toBeTruthy();
      expect(main().getByText(/Below the minimum/)).toBeTruthy();
      expect(screen.queryAllByRole("link", { name: "My team" }).length).toBeGreaterThan(0);

      await removeSam(t, seeded);

      await waitFor(() => expect(main().queryByRole("button", { name: "Leave team" })).toBeNull());
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`);
      expect(await mainHeading("Alpha")).toBeTruthy();
      expect(main().queryByText(/Below the minimum/)).toBeNull();
      await waitFor(() =>
        expect(screen.queryAllByRole("link", { name: "My team" })).toHaveLength(0),
      );
      expect(screen.queryAllByRole("link", { name: "Entries" })).toHaveLength(0);
    });

    test("on Entries, which sends them to the Overview", async () => {
      const { t, router, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/entries`, {
        as: "user_alpha_member",
        seed: seeding(),
      });
      expect(await mainHeading("Entries")).toBeTruthy();

      await removeSam(t, seeded);

      await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}`));
      expect(await mainHeading("Urban Legends 2026")).toBeTruthy();
    });
  });
});
