import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";
import { renderAt } from "./renderAt";

// One real zone the domain refuses, so the real updateProfile throws a real
// invalidTimezone refusal. convex-test loads the backend through Vite, so the
// backend's own import of the domain sees this mock too.
const REFUSED_ZONE = "Pacific/Chatham";

vi.mock("@urban-legends/domain", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@urban-legends/domain")>();
  return { ...actual, isTimezone: (zone: string) => zone !== REFUSED_ZONE && actual.isTimezone(zone) };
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

const deviceLabel = () => `Device timezone (currently ${Intl.DateTimeFormat().resolvedOptions().timeZone})`;

async function openProfile(fields?: { timezone?: string }) {
  const rendered = await renderAt("/profile", { as: "user_rita", seed: seedRita(fields) });
  await screen.findByRole("heading", { name: "Profile" });
  return rendered;
}

const timezoneInput = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Display timezone" });

// Typed, not pasted: Base UI opens the popup only for an input event with an
// inputType, and treats a bare change as autofill.
function typeZone(text: string) {
  fireEvent.input(timezoneInput(), { target: { value: text }, inputType: "insertText" });
}

function rowOf(t: TestBackend, userId: unknown) {
  return t.run((ctx) => ctx.db.get(userId as never)) as Promise<{ timezone?: string } | null>;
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

test("a refused zone shows the refusal as a toast and snaps back to the stored zone", async () => {
  const { t, seeded } = await openProfile({ timezone: "Europe/Lisbon" });

  typeZone("Chatham");
  fireEvent.click(await screen.findByRole("option", { name: REFUSED_ZONE }));

  expect(await screen.findByText("That isn't a valid time zone.")).toBeTruthy();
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
