import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { CompetitionStatus } from "@urban-legends/domain";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { wallTime } from "~/lib/datetime";
import { expectInvalidFocus } from "./controls";
import { renderAt } from "./renderAt";
import { expectPageForm } from "./forms";
import { seedAdmin, seedFixtures, seedPendingReviews, setStatus } from "./seed";

// A refusal is shown inline as an alert, never as a toast.
const ALERT = '[role="alert"]';

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

const CREATOR = "user_2026_creator";

function seeding(extra?: (t: TestBackend, ids: Ids) => Promise<unknown>) {
  return async (t: TestBackend) => {
    const ids = await seedFixtures(t);
    await extra?.(t, ids);
    return ids;
  };
}

function row(t: TestBackend, competitionId: Id<"competitions">) {
  return t.run(async (ctx) => (await ctx.db.get(competitionId))!);
}

// The status badge also sits in the rail's switcher, so everything is read from the main column.
const main = () => within(screen.getByRole("main"));

async function openLifecycle(
  status: CompetitionStatus = "active",
  extra?: (t: TestBackend, ids: Ids) => Promise<unknown>,
) {
  const rendered = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/manage`, {
    as: CREATOR,
    seed: seeding(async (t, ids) => {
      await setStatus(t, ids.c2026, status);
      await extra?.(t, ids);
    }),
  });
  await screen.findByRole("heading", { level: 1, name: "Lifecycle" });
  const details = await main().findByRole("form", { name: "Details" });
  return { ...rendered, details: within(details) };
}

const DATE_LABELS = [
  ["Registration opens", "registrationOpensAt"],
  ["Registration closes", "registrationClosesAt"],
  ["Scoring starts", "startsAt"],
  ["Scoring ends", "endsAt"],
] as const;

const valueOf = (element: HTMLElement) => (element as HTMLInputElement).value;

test("is a page form: Details and Dates, then Save details; then the Status section", async () => {
  await openLifecycle();

  expectPageForm({
    title: "Lifecycle · Urban Legends 2026 · Urban Legends",
    sections: ["Details", "Dates", "Status"],
    submit: "Save details",
  });
});

describe("the Details form", () => {
  test("is prefilled with the stored name, the dates as Lisbon wall times and the starting Preset", async () => {
    const { t, seeded, details } = await openLifecycle();
    const stored = await row(t, seeded.c2026);

    expect(valueOf(details.getByLabelText("Name"))).toBe("Urban Legends 2026");
    for (const [label, key] of DATE_LABELS) {
      expect(valueOf(details.getByLabelText(label))).toBe(wallTime(stored[key], "Europe/Lisbon"));
    }
    expect(details.getByText("Starting point")).toBeTruthy();
    expect(details.getByText("Urban Legends 2026")).toBeTruthy();
  });

  test("saves a new name and leaves every stored date as it was", async () => {
    const { t, seeded, details } = await openLifecycle();
    const before = await row(t, seeded.c2026);

    fireEvent.change(details.getByLabelText("Name"), { target: { value: "Urban Legends Autumn" } });
    fireEvent.click(details.getByRole("button", { name: "Save details" }));

    expect(await screen.findByText("Details saved.")).toBeTruthy();
    const after = await row(t, seeded.c2026);
    expect(after.name).toBe("Urban Legends Autumn");
    for (const [, key] of DATE_LABELS) expect(after[key]).toBe(before[key]);
  });

  test("a name another Competition has, in another case and with spaces, is an alert and writes nothing", async () => {
    const { t, seeded, details } = await openLifecycle();

    fireEvent.change(details.getByLabelText("Name"), { target: { value: " urban legends 2025 " } });
    fireEvent.click(details.getByRole("button", { name: "Save details" }));

    expect(
      await screen.findByText("That name is already taken.", { selector: ALERT }),
    ).toBeTruthy();
    expect((await row(t, seeded.c2026)).name).toBe("Urban Legends 2026");
  });

  for (const [what, change, message] of [
    ["a blank name", ["Name", "   "], "Give the competition a name."],
    [
      "registration closing before it opens",
      ["Registration closes", "2020-01-01T00:00"],
      "Check the dates: each phase has to end after it starts.",
    ],
  ] as const) {
    test(`${what} is refused on its field, which takes focus, and leaves the row unchanged`, async () => {
      const { t, seeded, details } = await openLifecycle();
      const before = await row(t, seeded.c2026);

      fireEvent.change(details.getByLabelText(change[0]), { target: { value: change[1] } });
      fireEvent.click(details.getByRole("button", { name: "Save details" }));

      await waitFor(() => expectInvalidFocus(details.getByLabelText(change[0]), message));
      expect(await row(t, seeded.c2026)).toEqual(before);
    });
  }
});

const dialog = () => screen.findByRole("alertdialog");
const dialogClosed = () => waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
const actionNames = ["Open registration", "Start", "End"];
const actions = () => actionNames.filter((name) => main().queryByRole("button", { name }) !== null);

async function statusBecomes(
  t: TestBackend,
  competitionId: Id<"competitions">,
  status: CompetitionStatus,
) {
  await waitFor(async () => expect((await row(t, competitionId)).status).toBe(status));
}

describe("the lifecycle step", () => {
  test("a draft offers Open registration, which moves it to registration and then offers Start", async () => {
    const { t, seeded } = await openLifecycle("draft");
    expect(main().getByText("Draft")).toBeTruthy();
    expect(actions()).toEqual(["Open registration"]);

    fireEvent.click(main().getByRole("button", { name: "Open registration" }));
    const confirm = within(await dialog());
    expect(confirm.getByRole("heading", { name: "Open registration?" })).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Confirm" }));

    await statusBecomes(t, seeded.c2026, "registration");
    await dialogClosed();
    expect(await main().findByRole("button", { name: "Start" })).toBeTruthy();
    expect(actions()).toEqual(["Start"]);
  });

  test("Start lists the Teams below the minimum size, and Confirm starts it anyway", async () => {
    const { t, seeded } = await openLifecycle("registration");
    expect((await row(t, seeded.c2026)).config.teamSize.min).toBe(3);

    fireEvent.click(main().getByRole("button", { name: "Start" }));
    const confirm = within(await dialog());
    expect(await confirm.findByText("Night Owls (2 members)")).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Confirm" }));

    await statusBecomes(t, seeded.c2026, "active");
    await dialogClosed();
    expect(await main().findByRole("button", { name: "End" })).toBeTruthy();
  });

  test("End counts the pending Entries and MissionClaims, and Confirm ends it anyway", async () => {
    const { t, seeded } = await openLifecycle("active", (t, ids) =>
      seedPendingReviews(t, ids.c2026, ids.team2026),
    );

    fireEvent.click(main().getByRole("button", { name: "End" }));
    const confirm = within(await dialog());
    expect(await confirm.findByText("1 pending entry")).toBeTruthy();
    expect(confirm.getByText("1 pending mission claim")).toBeTruthy();
    fireEvent.click(confirm.getByRole("button", { name: "Confirm" }));

    await statusBecomes(t, seeded.c2026, "ended");
    await dialogClosed();
  });

  test("a step that went stale while its dialog was open is refused inside it, and the page follows the stored status", async () => {
    const { t, seeded } = await openLifecycle("registration");

    fireEvent.click(main().getByRole("button", { name: "Start" }));
    const confirm = within(await dialog());
    await setStatus(t, seeded.c2026, "active");
    fireEvent.click(confirm.getByRole("button", { name: "Confirm" }));

    expect((await confirm.findByRole("alert")).textContent).toBe(
      "The competition can't move to that phase from where it is.",
    );
    fireEvent.click(confirm.getByRole("button", { name: "Cancel" }));
    await dialogClosed();
    expect((await row(t, seeded.c2026)).status).toBe("active");
    expect(main().getByText("Active")).toBeTruthy();
    expect(actions()).toEqual(["End"]);
  });
});

test("an ended Competition is read-only: every field disabled, no Save and no step", async () => {
  const { details } = await openLifecycle("ended");

  expect(
    main().getByText("This competition has ended, so its details can no longer change."),
  ).toBeTruthy();
  for (const label of ["Name", "Description", ...DATE_LABELS.map(([l]) => l)]) {
    expect((details.getByLabelText(label) as HTMLInputElement).disabled).toBe(true);
  }
  expect(details.queryByRole("button", { name: "Save details" })).toBeNull();
  expect(actions()).toEqual([]);
});

describe("the Next step card on the Overview", () => {
  async function overview(
    as: string | null,
    extra?: (t: TestBackend, ids: Ids) => Promise<unknown>,
  ) {
    const rendered = await renderAt(({ c2026 }: Ids) => `/c/${c2026}`, {
      as,
      seed: seeding(extra),
    });
    await screen.findByRole("heading", { level: 1, name: "Urban Legends 2026" });
    return rendered;
  }
  const nextStepLink = () => main().queryByRole("link", { name: "Go to Lifecycle" });

  for (const [as, extra] of [
    [CREATOR, undefined],
    ["user_admin", seedAdmin],
  ] as const) {
    test(`shows to ${as}, linking to the Lifecycle page`, async () => {
      const { seeded } = await overview(as, extra);

      expect(main().getByRole("heading", { level: 2, name: "Next step" })).toBeTruthy();
      expect(main().getByText("Active: end the competition when scoring is over.")).toBeTruthy();
      await waitFor(() =>
        expect(nextStepLink()?.getAttribute("href")).toBe(`/c/${seeded.c2026}/manage`),
      );
    });
  }

  for (const as of ["user_2026_member", "user_2026_requester", null]) {
    test(`is absent for ${as ?? "a signed-out viewer"}`, async () => {
      await overview(as);
      expect(nextStepLink()).toBeNull();
    });
  }

  test("is absent for the manager once the Competition has ended", async () => {
    await overview(CREATOR, (t, ids) => setStatus(t, ids.c2026, "ended"));
    expect(nextStepLink()).toBeNull();
  });
});
