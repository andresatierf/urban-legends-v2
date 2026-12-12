import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";
import { checkedOf } from "./controls";
import { renderAt } from "./renderAt";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

// One real zone the domain refuses, so the real updateProfile throws a real
// invalidTimezone refusal. convex-test loads the backend through Vite, so the
// backend's own import of the domain sees this mock too.
const REFUSED_ZONE = "Pacific/Chatham";

vi.mock("@urban-legends/domain", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@urban-legends/domain")>();
  return {
    ...actual,
    isTimezone: (zone: string) => zone !== REFUSED_ZONE && actual.isTimezone(zone),
  };
});

afterEach(() => {
  document.documentElement.classList.remove("dark");
  toast.dismiss();
});

const seedRita =
  (fields: { timezone?: string } = {}) =>
  (t: TestBackend) =>
    t.run((ctx) =>
      ctx.db.insert("users", {
        clerkUserId: "user_rita",
        firstName: "Rita",
        email: "rita@example.com",
        clerkUpdatedAt: 1,
        updatedAt: 1,
        locale: "en",
        ...fields,
      }),
    );

const deviceLabel = () =>
  `Device timezone (currently ${Intl.DateTimeFormat().resolvedOptions().timeZone})`;

async function openProfile(fields?: { timezone?: string }) {
  const rendered = await renderAt("/profile", { as: "user_rita", seed: seedRita(fields) });
  await screen.findByRole("heading", { name: "Profile" });
  return rendered;
}

// The Combobox's trigger shows the chosen zone; its search input opens in the popup.
const timezoneTrigger = () =>
  within(screen.getByRole("main")).getByRole("combobox", { name: "Display timezone" });

async function openZones() {
  fireEvent.click(timezoneTrigger());
  return within(await screen.findByRole("dialog")).getByRole<HTMLInputElement>("combobox", {
    name: "Display timezone",
  });
}

// Typed, not pasted: Base UI filters only on an input event with an inputType, and
// treats a bare change as autofill.
async function typeZone(text: string) {
  fireEvent.input(await openZones(), { target: { value: text }, inputType: "insertText" });
}

function rowOf(t: TestBackend, userId: unknown) {
  return t.run((ctx) => ctx.db.get(userId as never)) as Promise<{ timezone?: string } | null>;
}

const CATEGORY_LABELS = ["Team", "Review", "Competition", "Roles"];

const checkbox = (name: string) => screen.getByRole("checkbox", { name });

function preferencesOf(t: TestBackend, userId: Id<"users">) {
  return t.run((ctx) =>
    ctx.db
      .query("notificationPreferences")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect(),
  );
}

test("shows the User's name and email, and no Clerk account button", async () => {
  await openProfile();

  const main = screen.getByRole("main");
  expect(within(main).getByRole("heading", { name: "Profile" })).toBeTruthy();
  expect(within(main).getByText("Rita")).toBeTruthy();
  expect(within(main).getByText("rita@example.com")).toBeTruthy();
  expect(document.querySelector(".cl-userButtonTrigger")).toBeNull();
});

test("is side-labelled sections: Display, then Push notifications", async () => {
  await openProfile();

  const main = within(screen.getByRole("main"));
  expect(main.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
    "Display",
    "Push notifications",
  ]);
  expect(document.title).toBe("Profile · Urban Legends");
  expect(await main.findByRole("group", { name: "Push notifications" })).toBeTruthy();
});

test("picking a zone saves it as the display timezone", async () => {
  const { t, seeded } = await openProfile();

  await typeZone("Lisbon");
  fireEvent.click(await screen.findByRole("option", { name: "Europe/Lisbon" }));

  await waitFor(async () => expect((await rowOf(t, seeded))?.timezone).toBe("Europe/Lisbon"));
  await waitFor(() => expect(timezoneTrigger().textContent).toBe("Europe/Lisbon"));
});

test("picking the device entry clears the display timezone", async () => {
  const { t, seeded } = await openProfile({ timezone: "Europe/Lisbon" });
  expect(timezoneTrigger().textContent).toBe("Europe/Lisbon");

  await openZones();
  const options = await screen.findAllByRole("option");
  expect(options[0]?.textContent).toBe(deviceLabel());
  fireEvent.click(options[0]!);

  await waitFor(async () => expect((await rowOf(t, seeded))?.timezone).toBeUndefined());
  await waitFor(() => expect(timezoneTrigger().textContent).toBe(deviceLabel()));
});

test("a refused zone shows the refusal as an alert and snaps back to the stored zone", async () => {
  const { t, seeded } = await openProfile({ timezone: "Europe/Lisbon" });

  await typeZone("Chatham");
  fireEvent.click(await screen.findByRole("option", { name: REFUSED_ZONE }));

  expect(
    await screen.findByText("That isn't a valid time zone.", { selector: ALERT }),
  ).toBeTruthy();
  expect((await rowOf(t, seeded))?.timezone).toBe("Europe/Lisbon");
  await waitFor(() => expect(timezoneTrigger().textContent).toBe("Europe/Lisbon"));
});

test("the theme applies to this device at once", async () => {
  await openProfile();

  fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  expect(localStorage.getItem("theme")).toBe("dark");
  expect(checkedOf(screen.getByRole("radio", { name: "Dark" }))).toBe(true);

  fireEvent.click(screen.getByRole("radio", { name: "Light" }));
  expect(document.documentElement.classList.contains("dark")).toBe(false);
});

test("sign out signs out of Clerk", async () => {
  const { signOut } = await openProfile();

  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  expect(signOut).toHaveBeenCalledTimes(1);
});

test("push preferences default to every Category on", async () => {
  await openProfile();

  // The hint is the section's reason, beside the group.
  await screen.findByRole("group", { name: "Push notifications" });
  const section = screen.getByRole("region", { name: "Push notifications" });
  expect(
    within(section).getByText("Sent to the mobile app. Your inbox keeps everything."),
  ).toBeTruthy();
  for (const label of CATEGORY_LABELS) expect(checkedOf(checkbox(label))).toBe(true);
  expect(checkedOf(checkbox("All categories"))).toBe(true);
});

test("turning one Category off saves only that Category", async () => {
  const { t, seeded } = await openProfile();
  await screen.findByRole("checkbox", { name: "Team" });

  fireEvent.click(checkbox("Team"));

  await waitFor(() => expect(checkedOf(checkbox("Team"))).toBe(false));
  const rows = await preferencesOf(t, seeded);
  expect(rows).toHaveLength(1);
  expect(rows[0]?.categories).toEqual({ team: { push: false } });
  for (const label of ["Review", "Competition", "Roles"])
    expect(checkedOf(checkbox(label))).toBe(true);
  expect(checkedOf(checkbox("All categories"))).toBe("mixed");
});

test("All categories shows a mixed state and turns every Category on, then off", async () => {
  const { t, seeded } = await renderAt("/profile", {
    as: "user_rita",
    seed: async (t) => {
      const userId = await seedRita()(t);
      await t.run((ctx) =>
        ctx.db.insert("notificationPreferences", {
          userId,
          categories: { review: { push: false } },
          updatedAt: 1,
        }),
      );
      return userId;
    },
  });
  const all = await screen.findByRole("checkbox", { name: "All categories" });
  expect(checkedOf(all)).toBe("mixed");

  fireEvent.click(all);

  await waitFor(() => expect(checkedOf(checkbox("Review"))).toBe(true));
  expect((await preferencesOf(t, seeded))[0]?.categories).toEqual({
    team: { push: true },
    review: { push: true },
    competition: { push: true },
    roles: { push: true },
  });
  for (const label of [...CATEGORY_LABELS, "All categories"]) {
    expect(checkedOf(checkbox(label))).toBe(true);
  }

  fireEvent.click(checkbox("All categories"));

  await waitFor(() => expect(checkedOf(checkbox("All categories"))).toBe(false));
  const stored = (await preferencesOf(t, seeded))[0]?.categories;
  expect(Object.values(stored ?? {}).map((c) => c?.push)).toEqual([false, false, false, false]);
  for (const label of [...CATEGORY_LABELS, "All categories"])
    expect(checkedOf(checkbox(label))).toBe(false);
});

test("a refused preference save shows the refusal as an alert and snaps back", async () => {
  const { t, seeded, mutation } = await openProfile();
  await screen.findByRole("checkbox", { name: "Roles" });
  mutation.mockImplementationOnce(async () => {
    throw new ConvexError({ code: "forbidden" });
  });

  fireEvent.click(checkbox("Roles"));

  expect(
    await screen.findByText("You're not allowed to do that.", { selector: ALERT }),
  ).toBeTruthy();
  expect(checkedOf(checkbox("Roles"))).toBe(true);
  expect(await preferencesOf(t, seeded)).toHaveLength(0);
});
