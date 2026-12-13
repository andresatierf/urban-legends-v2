import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { getFunctionName } from "convex/server";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { expectInvalidFocus } from "./controls";
import { renderAt } from "./renderAt";
import { seedAdmin, seedFixtures, seedJoinRequest, seedTeam, seedUser, setStatus } from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;
type Seeded = Ids & {
  alpha: Id<"teams">;
  bravo: Id<"teams">;
  charlie: Id<"teams">;
  delta: Id<"teams">;
  echo: Id<"teams">;
};

// The 2026 fixture at `status` with a Spectator `user_plain` (Sam) and, beside
// Night Owls (open, 2/5): 'Alpha' (open, 2/5), 'bravo' (closed, 1/5), 'Charlie'
// and 'Delta' (open, 1/5) and 'Echo' (open, 5/5). `extra` adds the JoinRequests
// a test needs once they exist.
function seeding(
  status: CompetitionStatus,
  extra?: (t: TestBackend, seeded: Seeded) => Promise<unknown>,
) {
  return async (t: TestBackend): Promise<Seeded> => {
    const ids = await seedFixtures(t);
    await setStatus(t, ids.c2026, status);
    await seedUser(t, "user_plain");
    const seeded = {
      ...ids,
      alpha: await seedTeam(t, ids.c2026, "Alpha", { memberClerkIds: ["user_alpha_member"] }),
      bravo: await seedTeam(t, ids.c2026, "bravo", { joinPolicy: "closed" }),
      charlie: await seedTeam(t, ids.c2026, "Charlie"),
      delta: await seedTeam(t, ids.c2026, "Delta"),
      echo: await seedTeam(t, ids.c2026, "Echo", {
        memberClerkIds: ["user_echo_1", "user_echo_2", "user_echo_3", "user_echo_4"],
      }),
    };
    await extra?.(t, seeded);
    return seeded;
  };
}

// jsdom applies no CSS, so the rail and the phone header are both in the DOM:
// page content is read from the main column, and a dialog from the document,
// where it is portalled.
const main = () => within(screen.getByRole("main"));
const mainSoon = async () => within(await screen.findByRole("main"));
const href = (link: HTMLElement | null) => link?.getAttribute("href");
const dialog = () => within(screen.getByRole("dialog"));
const click = (element: HTMLElement) => fireEvent.click(element);

// A list row, found by its Team's link.
const row = (name: string) =>
  within(main().getByRole("link", { name }).closest("li") as HTMLElement);
const rowSoon = async (name: string) => {
  await (await mainSoon()).findByRole("link", { name });
  return row(name);
};

function joinRequests(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("joinRequests").collect());
}
async function joinRequest(t: TestBackend, id: Id<"joinRequests">) {
  return (await joinRequests(t)).find((request) => request._id === id);
}
function userId(t: TestBackend, clerkUserId: string) {
  return t.run(async (ctx) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", clerkUserId))
      .unique();
    return user!._id;
  });
}
function roster(t: TestBackend, teamId: Id<"teams">) {
  return t.run(async (ctx) =>
    (
      await ctx.db
        .query("teamMembers")
        .withIndex("by_team", (q) => q.eq("teamId", teamId))
        .collect()
    ).filter((member) => member.leftAt === undefined),
  );
}

type Mutation = Awaited<ReturnType<typeof renderAt>>["mutation"];
const called = (mutation: Mutation, name: string) =>
  mutation.mock.calls.some(([reference]) => getFunctionName(reference) === name);

describe("the Teams list's join actions", () => {
  test("a Spectator in registration sees each row's own state", async () => {
    await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: seeding("registration", async (t, { alpha, charlie, delta }) => {
        await seedJoinRequest(t, alpha, "user_plain");
        await seedJoinRequest(t, charlie, "user_plain", { initiator: "team" });
        await seedJoinRequest(t, delta, "user_plain", { status: "rejected" });
      }),
    });

    const alpha = await rowSoon("Alpha");
    await alpha.findByText("Requested");
    expect(alpha.getAllByRole("button").map((button) => button.textContent)).toEqual(["Cancel"]);

    const charlie = row("Charlie");
    expect(charlie.getByText("Invited")).toBeTruthy();
    expect(charlie.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Accept",
      "Decline",
    ]);

    const delta = row("Delta");
    expect(delta.getByText("Rejected")).toBeTruthy();
    expect(delta.queryAllByRole("button")).toHaveLength(0);

    const echo = row("Echo");
    expect(echo.getByText("5 / 5")).toBeTruthy();
    expect(echo.getByText("Full")).toBeTruthy();
    expect(echo.queryAllByRole("button")).toHaveLength(0);

    const bravo = row("bravo");
    expect(bravo.queryAllByRole("button")).toHaveLength(0);
    expect(bravo.getAllByText("Invite only")).toHaveLength(1);

    const owls = row("Night Owls");
    expect(owls.getAllByRole("button").map((button) => button.textContent)).toEqual(["Request"]);
  });

  const noActions: [string | null, CompetitionStatus][] = [
    [null, "registration"],
    ["user_2026_member", "registration"],
    ["user_plain", "active"],
  ];
  for (const [as, status] of noActions) {
    test(`${as ?? "signed out"} in ${status} gets no row actions`, async () => {
      await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
        as,
        seed: seeding(status, (t, { charlie }) =>
          seedJoinRequest(t, charlie, "user_plain", { initiator: "team" }),
        ),
      });

      await rowSoon("Night Owls");
      for (const item of main().getAllByRole("listitem"))
        expect(within(item).queryAllByRole("button")).toHaveLength(0);
    });
  }

  test("Request sends a trimmed message and the row turns Requested, in place", async () => {
    const { router, t, seeded } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: seeding("registration"),
    });

    click(
      (await rowSoon("Night Owls")).getByRole("button", { name: "Request to join Night Owls" }),
    );
    expect(await screen.findByRole("dialog", { name: "Ask to join Night Owls" })).toBeTruthy();
    fireEvent.change(dialog().getByLabelText("Message (optional)"), {
      target: { value: "  hi  " },
    });
    click(dialog().getByRole("button", { name: "Send" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const owls = row("Night Owls");
    await owls.findByText("Requested");
    expect(owls.getAllByRole("button").map((button) => button.textContent)).toEqual(["Cancel"]);
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams`);

    const plain = await userId(t, "user_plain");
    const [sent] = (await joinRequests(t)).filter((request) => request.userId === plain);
    expect(sent).toMatchObject({
      teamId: seeded.team2026,
      initiator: "user",
      status: "pending",
      message: "hi",
    });
  });

  test("a 281-character message is refused inline without calling the server", async () => {
    const { mutation } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: seeding("registration"),
    });

    click(
      (await rowSoon("Night Owls")).getByRole("button", { name: "Request to join Night Owls" }),
    );
    await screen.findByRole("dialog");
    fireEvent.change(dialog().getByLabelText("Message (optional)"), {
      target: { value: "x".repeat(281) },
    });
    click(dialog().getByRole("button", { name: "Send" }));

    await waitFor(() =>
      expectInvalidFocus(
        dialog().getByLabelText("Message (optional)"),
        "The message can be at most 280 characters.",
      ),
    );
    expect(called(mutation, "joinRequests:request")).toBe(false);
  });

  test("Decline rejects the invite and Cancel withdraws the request, each leaving Request", async () => {
    let invite: Id<"joinRequests">;
    let request: Id<"joinRequests">;
    const { t } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: seeding("registration", async (t, { alpha, charlie }) => {
        request = await seedJoinRequest(t, alpha, "user_plain");
        invite = await seedJoinRequest(t, charlie, "user_plain", { initiator: "team" });
      }),
    });

    click((await rowSoon("Charlie")).getByRole("button", { name: "Decline invite from Charlie" }));
    await row("Charlie").findByRole("button", { name: "Request to join Charlie" });
    expect((await joinRequest(t, invite!))?.status).toBe("rejected");

    click(row("Alpha").getByRole("button", { name: "Cancel request to Alpha" }));
    await row("Alpha").findByRole("button", { name: "Request to join Alpha" });
    expect((await joinRequest(t, request!))?.status).toBe("cancelled");
  });

  test("the Team's Captain accepting elsewhere turns the joiner into a Player, live", async () => {
    let request: Id<"joinRequests">;
    const { t } = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/teams`, {
      as: "user_plain",
      seed: seeding("registration", async (t, { alpha }) => {
        request = await seedJoinRequest(t, alpha, "user_plain");
      }),
    });
    await (await rowSoon("Alpha")).findByRole("button", { name: "Cancel request to Alpha" });
    expect(main().getByRole("link", { name: "Create a Team" })).toBeTruthy();

    await t
      .withIdentity({ subject: "user_Alpha_captain" })
      .mutation(api.joinRequests.accept, { joinRequestId: request! });

    expect((await screen.findAllByRole("link", { name: "My team" })).length).toBeGreaterThan(0);
    await waitFor(() => expect(main().queryByRole("link", { name: "Create a Team" })).toBeNull());
    for (const item of main().getAllByRole("listitem"))
      expect(within(item).queryAllByRole("button")).toHaveLength(0);
  });
});

describe("the Overview's create-or-join card", () => {
  function openOverview() {
    let invite: Id<"joinRequests">;
    let request: Id<"joinRequests">;
    const rendered = renderAt(({ c2026 }: Seeded) => `/c/${c2026}`, {
      as: "user_plain",
      seed: seeding("registration", async (t, { alpha, team2026 }) => {
        invite = await seedJoinRequest(t, alpha, "user_plain", {
          initiator: "team",
          message: "Come run with us",
        });
        request = await seedJoinRequest(t, team2026, "user_plain");
      }),
    });
    return rendered.then((r) => ({ ...r, invite: invite!, request: request! }));
  }
  const invitations = () => within(main().getByRole("region", { name: "Invitations" }));
  const requests = () => within(main().getByRole("region", { name: "Your requests" }));

  test("lists the invitations and requests above Create and Browse", async () => {
    const { seeded } = await openOverview();

    await (await mainSoon()).findByRole("region", { name: "Invitations" });
    expect(href(invitations().getByRole("link", { name: "Alpha" }))).toBe(
      `/c/${seeded.c2026}/teams/${seeded.alpha}`,
    );
    expect(invitations().getByText("Come run with us")).toBeTruthy();
    expect(invitations().getByRole("button", { name: "Accept" })).toBeTruthy();
    expect(invitations().getByRole("button", { name: "Decline" })).toBeTruthy();

    expect(href(requests().getByRole("link", { name: "Night Owls" }))).toBe(
      `/c/${seeded.c2026}/teams/${seeded.team2026}`,
    );
    expect(requests().getByRole("button", { name: "Cancel" })).toBeTruthy();

    expect(main().getByRole("link", { name: "Create a Team" })).toBeTruthy();
    expect(main().getByRole("link", { name: "Browse Teams" })).toBeTruthy();
  });

  test("Cancel withdraws the request and drops it from the card", async () => {
    const { t, request } = await openOverview();

    await (await mainSoon()).findByRole("region", { name: "Your requests" });
    click(requests().getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(main().queryByRole("region", { name: "Your requests" })).toBeNull());
    expect((await joinRequest(t, request))?.status).toBe("cancelled");
    expect(main().getByRole("region", { name: "Invitations" })).toBeTruthy();
  });

  test("accepting an invitation swaps the card for the Team's, without navigating", async () => {
    const { router, seeded } = await openOverview();

    await (await mainSoon()).findByRole("region", { name: "Invitations" });
    click(invitations().getByRole("button", { name: "Accept" }));

    const open = await main().findByRole("link", { name: "Open team" });
    expect(href(open)).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`);
    expect(main().getByText("Alpha")).toBeTruthy();
    expect(main().getByText("3 / 5")).toBeTruthy();
    expect(main().getByText("Member")).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}`);
    expect(screen.getAllByRole("link", { name: "My team" }).length).toBeGreaterThan(0);
  });
});

describe("the Team page's Requests link", () => {
  test("the Captain gets it", async () => {
    const { seeded } = await renderAt(({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}`, {
      as: "user_Alpha_captain",
      seed: seeding("registration"),
    });

    const link = await (await mainSoon()).findByRole("link", { name: "Requests" });
    expect(href(link)).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}/requests`);
  });

  for (const as of ["user_alpha_member", null]) {
    test(`${as ?? "signed out"} does not`, async () => {
      await renderAt(({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}`, {
        as,
        seed: seeding("registration"),
      });

      await (await mainSoon()).findByRole("heading", { level: 1, name: "Alpha" });
      expect(main().queryByRole("link", { name: "Requests" })).toBeNull();
    });
  }

  // An Admin holds captainTeam on every Team, a deleted one included.
  test("a deleted Team's page has none, even for an Admin", async () => {
    await renderAt(
      ({ c2026, ghosts }: Ids & { ghosts: Id<"teams"> }) => `/c/${c2026}/teams/${ghosts}`,
      {
        as: "user_admin",
        seed: async (t) => {
          const ids = await seedFixtures(t);
          await setStatus(t, ids.c2026, "registration");
          await seedAdmin(t);
          return { ...ids, ghosts: await seedTeam(t, ids.c2026, "Ghosts", { deletedAt: 5000 }) };
        },
      },
    );

    await (await mainSoon()).findByRole("heading", { level: 1, name: "Ghosts" });
    expect(main().queryByRole("link", { name: "Requests" })).toBeNull();
    expect(main().queryAllByRole("button")).toHaveLength(0);
  });
});

describe("the Requests page", () => {
  const url = ({ c2026, alpha }: Seeded) => `/c/${c2026}/teams/${alpha}/requests`;
  const incoming = () => within(main().getByRole("region", { name: "Requests to join" }));
  const sent = () => within(main().getByRole("region", { name: "Sent invites" }));
  // The h1 renders before the data; the sections come with it.
  const pageSoon = () => screen.findByRole("region", { name: "Requests to join" });

  for (const as of ["user_alpha_member", "user_2026_captain"]) {
    test(`${as} is forbidden`, async () => {
      await renderAt(url, { as, seed: seeding("registration") });

      expect(
        await screen.findByRole("heading", { level: 1, name: "You can't open this page" }),
      ).toBeTruthy();
      expect(main().queryByRole("heading", { name: "Requests" })).toBeNull();
    });
  }

  test("signed out goes to sign-in, remembering the path", async () => {
    const { router, seeded } = await renderAt(url, { seed: seeding("registration") });

    await waitFor(() => expect(router.state.location.pathname).toBe("/sign-in"));
    expect(router.state.location.search).toEqual({ redirect: url(seeded) });
  });

  test("the Captain accepts a request, and the roster grows in place", async () => {
    const { router, seeded } = await renderAt(url, {
      as: "user_Alpha_captain",
      seed: seeding("registration", (t, { alpha }) =>
        t
          .withIdentity({ subject: "user_plain" })
          .mutation(api.joinRequests.request, { teamId: alpha, message: "Let me in" }),
      ),
    });

    await pageSoon();
    const sam = await incoming().findByRole("listitem");
    expect(within(sam).getByText("Sam")).toBeTruthy();
    expect(within(sam).getByText("Let me in")).toBeTruthy();
    expect(main().getByText("2 / 5")).toBeTruthy();

    click(within(sam).getByRole("button", { name: "Accept request from Sam" }));

    await incoming().findByText("No one is asking to join.");
    await main().findByText("3 / 5");
    expect(router.state.location.pathname).toBe(url(seeded));

    click(main().getByRole("link", { name: "Alpha" }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${seeded.c2026}/teams/${seeded.alpha}`),
    );
    await screen.findByRole("heading", { level: 1, name: "Alpha" });
    const names = main()
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(names.some((text) => text?.includes("Sam"))).toBe(true);
  });

  test("Reject and Cancel resolve the rows and leave each section empty", async () => {
    let request: Id<"joinRequests">;
    let invite: Id<"joinRequests">;
    const { t } = await renderAt(url, {
      as: "user_Alpha_captain",
      seed: seeding("registration", async (t, { alpha }) => {
        request = await seedJoinRequest(t, alpha, "user_plain", { message: "Let me in" });
        await seedUser(t, "user_rita", { firstName: "Rita" });
        invite = await seedJoinRequest(t, alpha, "user_rita", { initiator: "team" });
      }),
    });

    await pageSoon();
    const reject = await incoming().findByRole("button", { name: "Reject request from Sam" });
    reject.focus();
    click(reject);
    await incoming().findByText("No one is asking to join.");
    expect((await joinRequest(t, request!))?.status).toBe("rejected");
    // The row went with its last action: focus moves to its section, never <body>.
    await waitFor(() =>
      expect(document.activeElement).toBe(
        main().getByRole("heading", { level: 2, name: "Requests to join" }),
      ),
    );

    expect(sent().getByText("Rita")).toBeTruthy();
    click(sent().getByRole("button", { name: "Cancel invite to Rita" }));
    await sent().findByText("No invites are waiting for an answer.");
    expect((await joinRequest(t, invite!))?.status).toBe("cancelled");
  });

  test("Invite finds a User by name, never by an email fragment, and their accept grows the Team in place", async () => {
    const { t, seeded, router } = await renderAt(url, {
      as: "user_Alpha_captain",
      seed: seeding("registration", async (t, { c2026 }) => {
        await seedUser(t, "user_rita", { firstName: "Rita", email: "rita@example.com" });
        // A Captain named with "ri", on a Team, so never a result.
        await seedTeam(t, c2026, "Rivals");
      }),
    });

    await pageSoon();
    click(main().getByRole("button", { name: "Invite" }));
    await screen.findByRole("dialog", { name: "Invite to Alpha" });
    const send = () => dialog().getByRole("button", { name: "Send" }) as HTMLButtonElement;
    const search = (query: string) =>
      fireEvent.change(dialog().getByRole("searchbox", { name: "Search by name or email" }), {
        target: { value: query },
      });
    // Send is never disabled: with no one picked it says so on the search, and focuses it.
    click(send());
    await waitFor(() =>
      expectInvalidFocus(
        dialog().getByRole("searchbox", { name: "Search by name or email" }),
        "Pick someone to invite first.",
      ),
    );

    search("rita@");
    expect(await dialog().findByText("No one matches that search.")).toBeTruthy();

    search("Ri");
    const rita = await dialog().findByRole("button", { name: "Rita" });
    expect(dialog().queryByRole("button", { name: "Rivals Lead" })).toBeNull();

    click(rita);
    expect(rita.getAttribute("aria-pressed")).toBe("true");
    fireEvent.change(dialog().getByLabelText("Message (optional)"), {
      target: { value: "Join us" },
    });
    click(send());

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await sent().findByText("Rita")).toBeTruthy();
    const ritaId = await userId(t, "user_rita");
    const [invite] = (await joinRequests(t)).filter((request) => request.userId === ritaId);
    expect(invite).toMatchObject({
      teamId: seeded.alpha,
      initiator: "team",
      status: "pending",
      message: "Join us",
    });

    await t
      .withIdentity({ subject: "user_rita" })
      .mutation(api.joinRequests.accept, { joinRequestId: invite!._id });

    await main().findByText("3 / 5");
    await sent().findByText("No invites are waiting for an answer.");
    expect(router.state.location.pathname).toBe(url(seeded));
  });

  test("accepting onto a full Team is an alert, and the request stays", async () => {
    const { t, seeded } = await renderAt(url, {
      as: "user_Alpha_captain",
      seed: seeding("registration", async (t, { alpha, c2026 }) => {
        for (const n of [1, 2, 3]) {
          const member = await seedUser(t, `user_alpha_extra_${n}`);
          await t.run((ctx) =>
            ctx.db.insert("teamMembers", {
              teamId: alpha,
              userId: member,
              competitionId: c2026,
              role: "member",
              joinedAt: 2000 + n,
              createdBy: member,
              updatedAt: 2000,
            }),
          );
        }
        await seedJoinRequest(t, alpha, "user_plain");
      }),
    });

    await pageSoon();
    await main().findByText("5 / 5");
    click(await incoming().findByRole("button", { name: "Accept request from Sam" }));

    expect(await screen.findByText("That team is full.", { selector: ALERT })).toBeTruthy();
    expect(incoming().getByText("Sam")).toBeTruthy();
    expect(await roster(t, seeded.alpha)).toHaveLength(5);
  });
});
