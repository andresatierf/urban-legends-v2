import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { zonedInstant } from "~/lib/datetime";
import { expectInvalidFocus } from "./controls";
import { renderAt } from "./renderAt";
import { expectPageForm } from "./forms";
import { seedAdmin, seedFixtures, seedOrganizer, seedUser } from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

function seeding(extra?: (t: TestBackend) => Promise<unknown>) {
  return async (t: TestBackend) => {
    const ids = await seedFixtures(t);
    await extra?.(t);
    return ids;
  };
}

const newLink = (home: HTMLElement) =>
  within(home).queryByRole("link", { name: "New competition" });

describe("the New competition link on the home", () => {
  for (const [as, extra] of [
    ["user_organizer", seedOrganizer],
    ["user_admin", seedAdmin],
  ] as const) {
    test(`shows for ${as}, pointing at /competitions/new`, async () => {
      await renderAt("/", { as, seed: seeding(extra) });

      const home = await screen.findByTestId("competitions-home");
      expect(newLink(home)?.getAttribute("href")).toBe("/competitions/new");
    });
  }

  test("is absent for a plain User", async () => {
    await renderAt("/", { as: "user_plain", seed: seeding((t) => seedUser(t, "user_plain")) });

    const home = await screen.findByTestId("competitions-home");
    expect(within(home).getByText("Urban Legends 2025")).toBeTruthy();
    expect(newLink(home)).toBeNull();
  });

  test("is absent signed out", async () => {
    await renderAt("/", { seed: seeding() });

    const home = await screen.findByTestId("competitions-home");
    expect(within(home).getByText("Urban Legends 2025")).toBeTruthy();
    expect(newLink(home)).toBeNull();
  });
});

const DATES = {
  "Registration opens": "2026-10-01T09:00",
  "Registration closes": "2026-10-15T18:00",
  "Scoring starts": "2026-10-16T00:00",
  "Scoring ends": "2026-11-30T23:30",
};

async function openForm(extra?: (t: TestBackend) => Promise<unknown>) {
  const rendered = await renderAt("/competitions/new", {
    as: "user_organizer",
    seed: seeding(async (t) => {
      await seedOrganizer(t);
      await extra?.(t);
    }),
  });
  await screen.findByRole("heading", { level: 1, name: "New competition" });
  return rendered;
}

describe("the form", () => {
  test("is a page form: Start, Details and Dates, then Create competition and Cancel", async () => {
    await openForm();

    expectPageForm({
      title: "New competition · Urban Legends",
      sections: ["Start", "Details", "Dates"],
      submit: "Create competition",
      cancel: "/",
    });
  });
});

function fill(name: string, dates: Record<string, string> = DATES) {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: name } });
  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: "A night-time run." },
  });
  // jsdom keeps a datetime-local value only in the 'YYYY-MM-DDTHH:mm' shape.
  for (const [label, value] of Object.entries(dates)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

const submit = () => fireEvent.click(screen.getByRole("button", { name: "Create competition" }));

function competitions(t: TestBackend) {
  return t.run((ctx) => ctx.db.query("competitions").collect());
}

async function created(t: TestBackend, seeded: Ids) {
  let row: Awaited<ReturnType<typeof competitions>>[number] | undefined;
  await waitFor(async () => {
    row = (await competitions(t)).find((c) => c._id !== seeded.c2025 && c._id !== seeded.c2026);
    expect(row).toBeDefined();
  });
  return row!;
}

describe("creating a Competition", () => {
  test("from the 2026 Preset lands on its Manage page, as a draft in the Preset's zone", async () => {
    const { router, t, seeded } = await openForm();

    fireEvent.click(screen.getByRole("radio", { name: "Urban Legends 2026" }));
    expect(screen.getByText("Times in Europe/Lisbon")).toBeTruthy();
    fill("Night Run 2027");
    submit();

    const row = await created(t, seeded);
    await waitFor(() => expect(router.state.location.pathname).toBe(`/c/${row._id}/manage`));
    const main = screen.getByRole("main");
    expect(await within(main).findByRole("heading", { name: "Lifecycle" })).toBeTruthy();
    expect(row).toMatchObject({
      name: "Night Run 2027",
      description: "A night-time run.",
      status: "draft",
      presetKey: "2026",
      registrationOpensAt: zonedInstant(DATES["Registration opens"], "Europe/Lisbon"),
      registrationClosesAt: zonedInstant(DATES["Registration closes"], "Europe/Lisbon"),
      startsAt: zonedInstant(DATES["Scoring starts"], "Europe/Lisbon"),
      endsAt: zonedInstant(DATES["Scoring ends"], "Europe/Lisbon"),
    });

    await router.navigate({ to: "/", search: { all: true } });
    const home = await screen.findByRole("list", { name: "Competitions" });
    const listed = within(home).getByRole("link", { name: "Night Run 2027" }).closest("li")!;
    expect(within(listed).getByText("Draft")).toBeTruthy();
  });

  test("Blank lands on its Configuration page, with no presetKey, in the creator's own zone", async () => {
    const { router, t, seeded } = await openForm((t) =>
      t.run(async (ctx) => {
        const user = await ctx.db
          .query("users")
          .withIndex("by_clerk_user_id", (q) => q.eq("clerkUserId", "user_organizer"))
          .unique();
        await ctx.db.patch(user!._id, { timezone: "America/New_York" });
      }),
    );

    fireEvent.click(screen.getByRole("radio", { name: "Blank" }));
    expect(screen.getByText("Times in America/New_York")).toBeTruthy();
    fill("Night Run 2027");
    submit();

    const row = await created(t, seeded);
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/c/${row._id}/manage/configuration`),
    );
    const main = screen.getByRole("main");
    expect(await within(main).findByRole("heading", { name: "Configuration" })).toBeTruthy();
    expect(row).not.toHaveProperty("presetKey");
    expect(row.config.timezone).toBe("America/New_York");
    expect(row.startsAt).toBe(zonedInstant(DATES["Scoring starts"], "America/New_York"));
  });

  test("a name another Competition has, in another case and with spaces, is an alert and writes nothing", async () => {
    const { router, t } = await openForm();

    fill(" urban legends 2026 ");
    submit();

    expect(
      await screen.findByText("That name is already taken.", { selector: ALERT }),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe("/competitions/new");
    expect(await competitions(t)).toHaveLength(2);
  });

  for (const [what, dates, field] of [
    [
      "registration closing before it opens",
      { ...DATES, "Registration closes": "2026-09-30T09:00" },
      "Registration closes",
    ],
    [
      "scoring ending before it starts",
      { ...DATES, "Scoring ends": "2026-10-15T23:00" },
      "Scoring ends",
    ],
    ["a date left empty", { ...DATES, "Scoring starts": "" }, "Scoring starts"],
  ] as const) {
    test(`${what} is refused on ${field}, which takes focus, without calling the server`, async () => {
      const { router, t } = await openForm();

      fill("Night Run 2027", dates);
      submit();

      await waitFor(() =>
        expectInvalidFocus(
          screen.getByLabelText(field),
          "Check the dates: each phase has to end after it starts.",
        ),
      );
      expect(
        screen.getByRole<HTMLButtonElement>("button", { name: "Create competition" }).disabled,
      ).toBe(false);
      expect(router.state.location.pathname).toBe("/competitions/new");
      expect(await competitions(t)).toHaveLength(2);
    });
  }

  test("a blank name is refused on Name, which takes focus, without calling the server", async () => {
    const { t } = await openForm();

    fill("   ");
    submit();

    await waitFor(() =>
      expectInvalidFocus(screen.getByLabelText("Name"), "Give the competition a name."),
    );
    expect(await competitions(t)).toHaveLength(2);
  });
});
