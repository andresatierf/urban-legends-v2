import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";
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

const timezoneInput = () =>
  screen.getByRole<HTMLInputElement>("combobox", { name: "Display timezone" });

// Typed, not pasted: Base UI opens the popup only for an input event with an
// inputType, and treats a bare change as autofill.
function typeZone(text: string) {
  fireEvent.input(timezoneInput(), { target: { value: text }, inputType: "insertText" });
}

function rowOf(t: TestBackend, userId: unknown) {
  return t.run((ctx) => ctx.db.get(userId as never)) as Promise<{ timezone?: string } | null>;
}

const CATEGORY_LABELS = ["Team", "Review", "Competition", "Roles"];

const checkbox = (name: string) => screen.getByRole<HTMLInputElement>("checkbox", { name });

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

test("picking a zone saves it as the display timezone", async () => {
  const { t, seeded } = await openProfile();

  typeZone("Lisbon");
  fireEvent.click(await screen.findByRole("option", { name: "Europe/Lisbon" }));

  await waitFor(async () => expect((await rowOf(t, seeded))?.timezone).toBe("Europe/Lisbon"));
  await waitFor(() => expect(timezoneInput().value).toBe("Europe/Lisbon"));
});

test("picking the device entry clears the display timezone", async () => {
  const { t, seeded } = await openProfile({ timezone: "Europe/Lisbon" });
  expect(timezoneInput().value).toBe("Europe/Lisbon");

  fireEvent.keyDown(timezoneInput(), { key: "ArrowDown" });
  const options = await screen.findAllByRole("option");
  expect(options[0]?.textContent).toBe(deviceLabel());
  fireEvent.click(options[0]!);

  await waitFor(async () => expect((await rowOf(t, seeded))?.timezone).toBeUndefined());
  await waitFor(() => expect(timezoneInput().value).toBe(deviceLabel()));
});

test("a refused zone shows the refusal as an alert and snaps back to the stored zone", async () => {
  const { t, seeded } = await openProfile({ timezone: "Europe/Lisbon" });

  typeZone("Chatham");
  fireEvent.click(await screen.findByRole("option", { name: REFUSED_ZONE }));

  expect(
    await screen.findByText("That isn't a valid time zone.", { selector: ALERT }),
  ).toBeTruthy();
  expect((await rowOf(t, seeded))?.timezone).toBe("Europe/Lisbon");
  await waitFor(() => expect(timezoneInput().value).toBe("Europe/Lisbon"));
});

test("the theme applies to this device at once", async () => {
  await openProfile();

  fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  expect(localStorage.getItem("theme")).toBe("dark");
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "Dark" }).checked).toBe(true);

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

  const group = await screen.findByRole("group", { name: "Push notifications" });
  expect(
    within(group).getByText("Sent to the mobile app. Your inbox keeps everything."),
  ).toBeTruthy();
  for (const label of CATEGORY_LABELS) expect(checkbox(label).checked).toBe(true);
  expect(checkbox("All categories").checked).toBe(true);
  expect(checkbox("All categories").indeterminate).toBe(false);
});

test("turning one Category off saves only that Category", async () => {
  const { t, seeded } = await openProfile();
  await screen.findByRole("checkbox", { name: "Team" });

  fireEvent.click(checkbox("Team"));

  await waitFor(() => expect(checkbox("Team").checked).toBe(false));
  const rows = await preferencesOf(t, seeded);
  expect(rows).toHaveLength(1);
  expect(rows[0]?.categories).toEqual({ team: { push: false } });
  for (const label of ["Review", "Competition", "Roles"])
    expect(checkbox(label).checked).toBe(true);
  expect(checkbox("All categories").indeterminate).toBe(true);
  expect(checkbox("All categories").checked).toBe(false);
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
  const all = await screen.findByRole<HTMLInputElement>("checkbox", { name: "All categories" });
  expect(all.indeterminate).toBe(true);
  expect(all.checked).toBe(false);

  fireEvent.click(all);

  await waitFor(() => expect(checkbox("Review").checked).toBe(true));
  expect((await preferencesOf(t, seeded))[0]?.categories).toEqual({
    team: { push: true },
    review: { push: true },
    competition: { push: true },
    roles: { push: true },
  });
  for (const label of [...CATEGORY_LABELS, "All categories"]) {
    expect(checkbox(label).checked).toBe(true);
    expect(checkbox(label).indeterminate).toBe(false);
  }

  fireEvent.click(checkbox("All categories"));

  await waitFor(() => expect(checkbox("All categories").checked).toBe(false));
  const stored = (await preferencesOf(t, seeded))[0]?.categories;
  expect(Object.values(stored ?? {}).map((c) => c?.push)).toEqual([false, false, false, false]);
  for (const label of [...CATEGORY_LABELS, "All categories"])
    expect(checkbox(label).checked).toBe(false);
  expect(checkbox("All categories").indeterminate).toBe(false);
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
  expect(checkbox("Roles").checked).toBe(true);
  expect(await preferencesOf(t, seeded)).toHaveLength(0);
});
