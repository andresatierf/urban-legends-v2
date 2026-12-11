import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { chooseOption } from "./controls";
import { renderAt } from "./renderAt";
import { seedFixtures, seedUser, setStatus } from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;
type Seeded = Ids & { rita: Id<"users"> };

const CREATOR = "user_2026_creator";

// Fixture Users have no name, so Rita is the one findable by name.
async function openRoles(extra?: (t: TestBackend, seeded: Seeded) => Promise<unknown>) {
  const rendered = await renderAt(({ c2026 }: Seeded) => `/c/${c2026}/manage/roles`, {
    as: CREATOR,
    seed: async (t) => {
      const ids = await seedFixtures(t);
      const rita = await seedUser(t, "user_rita", {
        firstName: "Rita",
        lastName: "Reis",
        email: "rita@example.com",
      });
      const seeded = { ...ids, rita };
      await extra?.(t, seeded);
      return seeded;
    },
  });
  await screen.findByRole("heading", { level: 1, name: "Roles" }, { timeout: 5000 });
  await screen.findByRole("list", { name: "People with a role" });
  return rendered;
}

function grantRole(
  t: TestBackend,
  { c2026, rita }: Seeded,
  role: "reviewer" | "competition_manager",
) {
  return t.run((ctx) =>
    ctx.db.insert("competitionRoles", {
      userId: rita,
      competitionId: c2026,
      role,
      createdBy: rita,
      updatedAt: 1000,
    }),
  );
}

function ritaRoles(t: TestBackend, { c2026, rita }: Seeded) {
  return t.run((ctx) =>
    ctx.db
      .query("competitionRoles")
      .withIndex("by_competition_and_user", (q) => q.eq("competitionId", c2026).eq("userId", rita))
      .collect(),
  );
}

const live = <Row extends { revokedAt?: number }>(rows: Row[]) =>
  rows.filter((row) => row.revokedAt === undefined);

// Rita can sit in both lists, so every lookup is scoped to one of them.
const holders = () => within(screen.getByRole("list", { name: "People with a role" }));
const results = () => within(screen.getByRole("list", { name: "Search results" }));
// A row, found by the person's name in it.
const rowOf = (list: ReturnType<typeof within>, name: string) =>
  within(list.getByText(name).closest("li")!);
const ritaHolder = () => rowOf(holders(), "Rita Reis");
const roleSelect = () => ritaHolder().getByRole("combobox", { name: "Role for Rita Reis" });

function search(query: string) {
  fireEvent.change(screen.getByRole("searchbox", { name: "Search by name or email" }), {
    target: { value: query },
  });
}

async function addRitaFromSearch() {
  search("rita");
  await screen.findByRole("list", { name: "Search results" });
  const result = rowOf(results(), "Rita Reis");
  expect(result.getByText("rita@example.com")).toBeTruthy();
  fireEvent.click(result.getByRole("button", { name: "Add Rita Reis" }));
}

// The file's first test pays its cold route load, which under the full turbo run
// can take most of Vitest's default 5s before its own waits even start.
const COLD_START = { timeout: 15_000 };

describe("the Roles page", COLD_START, () => {
  test("searching and adding a person as Reviewer lists them with that role and writes one live row", async () => {
    const { t, seeded } = await openRoles();

    await addRitaFromSearch();

    await waitFor(() => expect(roleSelect().textContent).toBe("Reviewer"));
    const rows = await ritaRoles(t, seeded);
    expect(rows).toHaveLength(1);
    expect(live(rows).map((row) => row.role)).toEqual(["reviewer"]);
    expect(
      (screen.getByRole("searchbox", { name: "Search by name or email" }) as HTMLInputElement)
        .value,
    ).toBe("");
  });

  test("changing a holder's role revokes the old row and writes the new one", async () => {
    const { t, seeded } = await openRoles((t, seeded) => grantRole(t, seeded, "reviewer"));
    await holders().findByText("Rita Reis");

    await chooseOption(roleSelect(), "Competition manager");

    await waitFor(() => expect(roleSelect().textContent).toBe("Competition manager"));
    const rows = await ritaRoles(t, seeded);
    expect(live(rows).map((row) => row.role)).toEqual(["competition_manager"]);
    expect(rows.find((row) => row.role === "reviewer")?.revokedAt).toBeTypeOf("number");
  });

  test("Revoke removes the holder and leaves no live row", async () => {
    const { t, seeded } = await openRoles((t, seeded) =>
      grantRole(t, seeded, "competition_manager"),
    );
    await holders().findByText("Rita Reis");

    const revoke = ritaHolder().getByRole("button", { name: "Revoke role from Rita Reis" });
    revoke.focus();
    fireEvent.click(revoke);

    await waitFor(() => expect(holders().queryByText("Rita Reis")).toBeNull());
    // Focus moves forward to the row that took its place, never <body>.
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    expect(holders().getAllByRole("listitem")[0]!.contains(document.activeElement)).toBe(true);
    expect(live(await ritaRoles(t, seeded))).toHaveLength(0);
  });

  test("a current holder is left out of the search results", async () => {
    await openRoles((t, seeded) => grantRole(t, seeded, "reviewer"));
    await holders().findByText("Rita Reis");

    search("rita");

    expect(await screen.findByText("No one matches that search.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Search results" })).toBeNull();
  });

  test("an ended Competition still opens and still takes a grant", async () => {
    const { t, seeded } = await openRoles((t, { c2026 }) => setStatus(t, c2026, "ended"));
    expect(screen.queryByRole("heading", { name: "You can't open this page" })).toBeNull();

    await addRitaFromSearch();

    await waitFor(() => expect(roleSelect().textContent).toBe("Reviewer"));
    expect(live(await ritaRoles(t, seeded)).map((row) => row.role)).toEqual(["reviewer"]);
  });

  test("a refused grant shows the refusal as an alert and writes nothing", async () => {
    const { t, seeded, mutation } = await openRoles();
    search("rita");
    await screen.findByRole("list", { name: "Search results" });
    const result = rowOf(results(), "Rita Reis");
    mutation.mockImplementationOnce(async () => {
      throw new ConvexError({ code: "userDeleted" });
    });

    fireEvent.click(result.getByRole("button", { name: "Add Rita Reis" }));

    expect(
      await screen.findByText("This account no longer exists.", { selector: ALERT }),
    ).toBeTruthy();
    expect(await ritaRoles(t, seeded)).toHaveLength(0);
  });
});
