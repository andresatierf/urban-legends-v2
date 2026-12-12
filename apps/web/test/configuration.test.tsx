import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import type { Configuration } from "@urban-legends/domain";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { expectInvalidFocus } from "./controls";
import { renderAt } from "./renderAt";
import { makeDraft, seedAdmin, seedFixtures, setStatus } from "./seed";

afterEach(() => {
  toast.dismiss();
});

type Ids = Awaited<ReturnType<typeof seedFixtures>>;

const CREATOR_2026 = "user_2026_creator";

// Both fixtures and `user_admin` (displayed as Sam), then `extra` before the first render.
async function openEditor(extra?: (t: TestBackend, ids: Ids) => Promise<unknown>) {
  const rendered = await renderAt(({ c2026 }: Ids) => `/c/${c2026}/manage/configuration`, {
    as: "user_admin",
    seed: async (t) => {
      const ids = await seedFixtures(t);
      await seedAdmin(t);
      await extra?.(t, ids);
      return ids;
    },
  });
  // The editor waits on the version list, then the latest snapshot, after the
  // shell's own queries: a cold first render under a loaded workspace run can
  // outlast findBy's default second.
  // The h1 renders at once; the Versions section only once the data is in.
  await screen.findByRole("heading", { level: 1, name: "Configuration" });
  await screen.findByRole("region", { name: "Versions" }, { timeout: 5000 });
  return rendered;
}

function stored(t: TestBackend, competitionId: Id<"competitions">) {
  return t.run(async (ctx) => (await ctx.db.get(competitionId))!);
}

function versionRows(t: TestBackend, competitionId: Id<"competitions">) {
  return t.run((ctx) =>
    ctx.db
      .query("competitionConfigVersions")
      .withIndex("by_competition_and_version", (q) => q.eq("competitionId", competitionId))
      .collect(),
  );
}

// Another client saving teamSize.max 6 over version 1, as the fixture's creator.
async function saveElsewhere(t: TestBackend, competitionId: Id<"competitions">) {
  const { config } = await stored(t, competitionId);
  const changed: Configuration = { ...config, teamSize: { ...config.teamSize, max: 6 } };
  return t.withIdentity({ subject: CREATOR_2026 }).mutation(api.competitions.updateConfiguration, {
    competitionId,
    expectedVersion: 1,
    config: changed,
  });
}

// Labels repeat across sections, so every field is found inside its named group.
// Sections are headed regions; Tier and Cap rows are groups.
const group = (name: string) =>
  screen.queryByRole("group", { name }) ?? screen.getByRole("region", { name });
const field = (groupName: string, label: string) =>
  within(group(groupName)).getByLabelText(label) as HTMLInputElement;
const setField = (groupName: string, label: string, value: string) =>
  fireEvent.change(field(groupName, label), { target: { value } });

const versions = () => screen.getByRole("region", { name: "Versions" });
const versionNames = () =>
  within(versions())
    .getAllByRole("listitem")
    .map((item) => within(item).getByText(/^Version \d+$/).textContent);
const trigger = (name: string) => screen.getByRole("button", { name });
// Opens a row's "Actions for …" menu and picks `item`.
async function pick(actions: string, item: string) {
  fireEvent.click(trigger(actions));
  fireEvent.click(await screen.findByRole("menuitem", { name: item }));
}
const saveButton = () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;

describe("editing the Configuration", () => {
  test("saves an edit as the next version, listed first with its author", async () => {
    const { t, seeded } = await openEditor();

    setField("Tier 1", "Individual points", "4");
    fireEvent.click(saveButton());

    await waitFor(() => expect(versionNames()).toEqual(["Version 2", "Version 1"]));
    const [newest] = within(versions()).getAllByRole("listitem");
    expect(within(newest!).getByText("Sam")).toBeTruthy();
    const competition = await stored(t, seeded.c2026);
    expect(competition.configVersion).toBe(2);
    expect(competition.config.scoring.tiers[0]!.points.individual).toBe(4);
  });

  test("shows an issue on its field; Save stays enabled, focuses it and writes nothing", async () => {
    const { t, seeded } = await openEditor();

    setField("Team size", "Minimum", "6");

    expect(
      within(group("Team size")).getByText("The minimum can't be above the maximum."),
    ).toBeTruthy();
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(saveButton());
    await waitFor(() =>
      expectInvalidFocus(field("Team size", "Minimum"), "The minimum can't be above the maximum."),
    );
    expect(await versionRows(t, seeded.c2026)).toHaveLength(1);
  });

  test("a save another client beat shows a conflict banner, keeps the draft, and Reload loads theirs", async () => {
    const { t, seeded } = await openEditor();

    setField("Tier 1", "Individual points", "7");
    await saveElsewhere(t, seeded.c2026);
    await waitFor(() => expect(versionNames()).toEqual(["Version 2", "Version 1"]));
    expect(field("Tier 1", "Individual points").value).toBe("7");
    fireEvent.click(saveButton());

    const banner = await screen.findByRole("alert");
    await waitFor(() => expect(document.activeElement).toBe(banner));
    expect(banner.textContent).toContain(
      "Someone else saved a new version while you were editing.",
    );
    expect(field("Tier 1", "Individual points").value).toBe("7");
    const competition = await stored(t, seeded.c2026);
    expect(competition.configVersion).toBe(2);
    expect(competition.config.teamSize.max).toBe(6);
    expect(competition.config.scoring.tiers[0]!.points.individual).toBe(2);

    fireEvent.click(within(banner).getByRole("button", { name: "Reload" }));

    await waitFor(() => expect(field("Team size", "Maximum").value).toBe("6"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(field("Tier 1", "Individual points").value).toBe("2");
  });

  test("Restore loads an earlier version into the editor, and Save writes it as a new version", async () => {
    const { t, seeded } = await openEditor((t, { c2026 }) => saveElsewhere(t, c2026));

    fireEvent.click(within(versions()).getByRole("button", { name: "View version 1" }));
    await screen.findByRole("heading", { name: "Version 1" });
    fireEvent.click(screen.getByRole("button", { name: "Restore" }));
    expect(field("Team size", "Maximum").value).toBe("5");
    fireEvent.click(saveButton());

    await waitFor(() => expect(versionNames()).toEqual(["Version 3", "Version 2", "Version 1"]));
    const competition = await stored(t, seeded.c2026);
    const v1 = (await versionRows(t, seeded.c2026)).find((row) => row.version === 1)!;
    expect(competition.configVersion).toBe(3);
    expect(competition.config).toEqual(v1.config);
    expect(competition.config.teamSize.max).toBe(5);
  });

  test("the time zone is locked outside draft, with the reason", async () => {
    await openEditor((t, { c2026 }) => setStatus(t, c2026, "registration"));

    const zone = screen.getByRole("combobox", { name: "Time zone" }) as HTMLSelectElement;
    expect(zone.disabled).toBe(true);
    expect(
      screen.getByText("The time zone can only change while the competition is a draft."),
    ).toBeTruthy();
  });

  test("the time zone can change on a draft", async () => {
    await openEditor((t, { c2026 }) => makeDraft(t, c2026));

    const zone = screen.getByRole("combobox", { name: "Time zone" }) as HTMLSelectElement;
    expect(zone.disabled).toBe(false);
    expect(
      screen.queryByText("The time zone can only change while the competition is a draft."),
    ).toBeNull();
  });

  test("an ended Competition's Configuration is read-only, its versions viewable but not restorable", async () => {
    await openEditor((t, { c2026 }) => setStatus(t, c2026, "ended"));

    const main = screen.getByRole("main");
    const controls = main.querySelectorAll("input, select");
    expect(controls.length).toBeGreaterThan(0);
    for (const control of controls) expect(control.matches(":disabled")).toBe(true);
    for (const name of ["Save", "Add tier", "Add cap"]) {
      expect(screen.queryByRole("button", { name })).toBeNull();
    }
    expect(
      screen.getByText("This competition has ended, so its configuration is read-only."),
    ).toBeTruthy();
    expect(versionNames()).toEqual(["Version 1"]);

    fireEvent.click(within(versions()).getByRole("button", { name: "View version 1" }));

    await screen.findByRole("heading", { name: "Version 1" });
    expect(screen.queryByRole("button", { name: "Restore" })).toBeNull();
  });

  test("removing a Tier an Entry holds is refused, puts it back and names it", async () => {
    const { t, seeded } = await openEditor();

    await pick("Actions for Regular", "Remove");
    expect(field("Tier 1", "Label").value).toBe("Urban Sports");
    fireEvent.click(saveButton());

    expect(
      await screen.findByText("Entries still use Regular, so the removed tiers were put back."),
    ).toBeTruthy();
    expect(field("Tier 1", "Label").value).toBe("Regular");
    expect(field("Tier 2", "Label").value).toBe("Urban Sports");
    expect(await versionRows(t, seeded.c2026)).toHaveLength(1);
  });

  test("adds a Tier keyed from its label", async () => {
    const { t, seeded } = await openEditor();

    const add = () => screen.getByRole("button", { name: "Add tier" }) as HTMLButtonElement;
    fireEvent.change(screen.getByLabelText("New tier label"), { target: { value: "Night Run" } });
    fireEvent.click(add());

    expect(within(group("Tier 3")).getByText("Key: nightRun")).toBeTruthy();
    expect(field("Tier 3", "Label").value).toBe("Night Run");
    fireEvent.click(saveButton());

    await waitFor(async () => expect((await stored(t, seeded.c2026)).configVersion).toBe(2));
    expect((await stored(t, seeded.c2026)).config.scoring.tiers[2]).toMatchObject({
      key: "nightRun",
      label: "Night Run",
    });
  });
});

// docs/design/components.md#patterns (Configuration rows) and
// docs/design/accessibility-web.md#controls-that-remove-themselves.
describe("Tier and Cap rows", () => {
  test("each row has an Actions menu with Move up, Move down and Remove, and no icon-only buttons", async () => {
    await openEditor();

    expect(screen.queryByRole("button", { name: /^(Remove|Move) / })).toBeNull();
    fireEvent.click(trigger("Actions for Regular"));
    const items = await screen.findAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Move up", "Move down", "Remove"]);
  });

  test("moving a Tier keeps focus on its Actions trigger", async () => {
    await openEditor();

    await pick("Actions for Regular", "Move down");

    expect(field("Tier 2", "Label").value).toBe("Regular");
    await waitFor(() => expect(document.activeElement).toBe(trigger("Actions for Regular")));
  });

  test("removing a Tier hands focus to the next row's trigger, then to Add tier", async () => {
    await openEditor();

    await pick("Actions for Regular", "Remove");
    await waitFor(() => expect(document.activeElement).toBe(trigger("Actions for Urban Sports")));

    await pick("Actions for Urban Sports", "Remove");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Add tier" })),
    );
  });

  test("removing the last Cap hands focus to Add cap", async () => {
    await openEditor();

    const caps = screen.getAllByRole("button", { name: /^Actions for Cap / });
    await pick(caps.at(-1)!.getAttribute("aria-label")!, "Remove");

    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Add cap" })),
    );
  });

  test("Add tier with no label is refused on the label, which takes focus", async () => {
    await openEditor();

    fireEvent.click(screen.getByRole("button", { name: "Add tier" }));

    await waitFor(() =>
      expectInvalidFocus(screen.getByLabelText("New tier label"), "Give the tier a label."),
    );
    expect(screen.queryByRole("group", { name: "Tier 3" })).toBeNull();
  });
});
