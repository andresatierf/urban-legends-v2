import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { checkedOf, descriptionOf } from "./controls";
import { renderAt } from "./renderAt";
import { seedAdmin, seedFixtures, seedOrganizer, seedUser } from "./seed";

afterEach(() => {
  toast.dismiss();
});

// `user_admin` shows as Sam; fixture Users have no name, so Rita is the one findable by name.
async function openAdminUsers(as = "user_admin", extra?: (t: TestBackend) => Promise<unknown>) {
  return renderAt("/admin/users", {
    as,
    seed: async (t) => {
      await seedFixtures(t);
      await extra?.(t);
      return seedUser(t, "user_rita", {
        firstName: "Rita",
        lastName: "Reis",
        email: "rita@example.com",
      });
    },
  });
}

function organizerRows(t: TestBackend, userId: Id<"users">) {
  return t.run(async (ctx) =>
    (
      await ctx.db
        .query("systemRoles")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect()
    ).filter((row) => row.role === "organizer"),
  );
}

const users = () => within(screen.getByRole("list", { name: "Users" }));
const checkbox = (user: string, role: string) =>
  within(users().getByRole("group", { name: user })).getByRole("checkbox", { name: role });

// The file's first test pays its cold route load, which under the full turbo run
// can take most of Vitest's default 5s before its own waits even start.
const COLD_START = { timeout: 15_000 };

describe("the Users admin page", COLD_START, () => {
  test("checking Organizer grants it and unchecking revokes it", async () => {
    const { t, seeded: rita } = await openAdminUsers("user_admin", seedAdmin);
    await screen.findByRole("group", { name: "Rita Reis" }, { timeout: 5000 });
    expect(checkedOf(checkbox("Rita Reis", "Organizer"))).toBe(false);

    fireEvent.click(checkbox("Rita Reis", "Organizer"));

    await waitFor(() => expect(checkedOf(checkbox("Rita Reis", "Organizer"))).toBe(true));
    const [granted, ...rest] = await organizerRows(t, rita);
    expect(rest).toHaveLength(0);
    expect(granted?.revokedAt).toBeUndefined();

    fireEvent.click(checkbox("Rita Reis", "Organizer"));

    await waitFor(() => expect(checkedOf(checkbox("Rita Reis", "Organizer"))).toBe(false));
    const rows = await organizerRows(t, rita);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.revokedAt).toBeTypeOf("number");
  });

  test("the viewer's own Admin checkbox is disabled with its reason, and another's is not", async () => {
    await openAdminUsers("user_admin", seedAdmin);
    await screen.findByRole("group", { name: "Rita Reis" }, { timeout: 5000 });

    const own = checkbox("Sam", "Admin");
    expect(checkedOf(own)).toBe(true);
    expect(own.getAttribute("aria-disabled")).toBe("true");
    expect(descriptionOf(own)).toBe("You can't remove your own Admin role.");
    fireEvent.click(own);
    expect(checkedOf(own)).toBe(true);
    expect(checkbox("Rita Reis", "Admin").hasAttribute("aria-disabled")).toBe(false);
    expect(checkedOf(checkbox("Rita Reis", "Admin"))).toBe(false);
  });

  test("the search narrows the list, and clearing it lists everyone again", async () => {
    await openAdminUsers("user_admin", seedAdmin);
    await screen.findByRole("group", { name: "Rita Reis" }, { timeout: 5000 });
    const box = screen.getByRole("searchbox", { name: "Search by name or email" });

    // Each new query shows the loading state before its list, so the list itself is awaited.
    fireEvent.change(box, { target: { value: "rita" } });

    await waitFor(() => expect(users().queryByRole("group", { name: "Sam" })).toBeNull());
    expect(users().getByRole("group", { name: "Rita Reis" })).toBeTruthy();

    fireEvent.change(box, { target: { value: "" } });

    await waitFor(() => expect(users().getByRole("group", { name: "Sam" })).toBeTruthy());
    expect(users().getByRole("group", { name: "Rita Reis" })).toBeTruthy();
  });

  test.each([
    ["user_2026_member", async () => {}],
    ["user_organizer", seedOrganizer],
  ])("%s gets the Forbidden page and no list", async (as, extra) => {
    await openAdminUsers(as, extra);

    expect(
      await screen.findByRole("heading", { level: 1, name: "You can't open this page" }),
    ).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Users" })).toBeNull();
  });
});
