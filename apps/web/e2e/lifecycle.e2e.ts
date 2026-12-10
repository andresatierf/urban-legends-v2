import { type Browser, expect, type Page, test } from "@playwright/test";
import { ADMIN_STATE, PLAYER_STATE, TEAMMATE_STATE } from "./storageState";

// The MVP lifecycle journey (#225): one Competition from the 2026 Preset to its
// Final standings, driven through the web app by three signed-in roles on the
// harness's freshly cleared local backend. Nothing is seeded beyond the
// harness's own `bootstrapAdmin`: the Admin is the manager and the Reviewer,
// the Player captains the Team and claims the Mission, the Teammate fulfils.

// The dev server compiles each route on its first visit, so the first look at a
// page can take longer than the default 5 s.
test.use({ actionTimeout: 30_000 });
test.describe.configure({ timeout: 240_000 });

const DAY = 24 * 60 * 60 * 1000;
const MISSION_POINTS = 7;

// A 1×1 PNG, posted through the app's real upload path.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
const image = (name: string) => ({ name, mimeType: "image/png", buffer: PNG });

/**
 * A `datetime-local` value for `ms`, read in UTC. The forms read it in the
 * Competition's zone, so the windows below keep a day's margin either side of now.
 */
const wall = (ms: number) => new Date(ms).toISOString().slice(0, 16);

// Each role's page, so a failure can attach what every role was looking at.
const pages = new Map<string, Page>();

async function signedIn(browser: Browser, role: string, storageState: string): Promise<Page> {
  const context = await browser.newContext({ storageState });
  const page = await context.newPage();
  pages.set(role, page);
  return page;
}

test.afterEach(async ({}, testInfo) => {
  for (const [role, page] of pages) {
    if (testInfo.status !== testInfo.expectedStatus) {
      const path = testInfo.outputPath(`${role}.png`);
      await page.screenshot({ path, fullPage: true });
      await testInfo.attach(role, { path, contentType: "image/png" });
    }
    await page.context().close();
  }
  pages.clear();
});

/**
 * Waits for a create form to land on its new record's page, and returns the id
 * the URL holds there after `/${segment}/`. The form's own `…/new` is not one.
 */
async function createdId(page: Page, segment: string, rest = ""): Promise<string> {
  const pattern = new RegExp(`/${segment}/(?!new\\b)([^/]+)${rest}$`);
  await page.waitForURL(pattern);
  return pattern.exec(new URL(page.url()).pathname)![1]!;
}

/** Confirms the open alert dialog with its `label` button. */
async function confirm(page: Page, label: string) {
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: label, exact: true }).click();
  await expect(dialog).toBeHidden();
}

/** Takes the Competition's next lifecycle step from its manage page. */
async function step(page: Page, competitionId: string, action: string, status: string) {
  await page.goto(`/c/${competitionId}/manage`);
  await page.getByRole("button", { name: action, exact: true }).click();
  await confirm(page, "Confirm");
  await expect(page.getByRole("button", { name: action, exact: true })).toBeHidden();
  await expect(page.getByText(status, { exact: true }).first()).toBeVisible();
}

test("the MVP lifecycle: 2026 Preset to Final standings", async ({ browser }) => {
  const admin = await signedIn(browser, "admin", ADMIN_STATE);
  const player = await signedIn(browser, "player", PLAYER_STATE);
  const teammate = await signedIn(browser, "teammate", TEAMMATE_STATE);
  const now = Date.now();

  // 1. The Admin creates a Competition from the 2026 Preset and opens registration.
  await admin.goto("/competitions/new");
  await admin.getByRole("radio", { name: /2026/ }).check();
  await admin.getByLabel("Name", { exact: true }).fill("Lifecycle Cup");
  await admin.getByLabel("Registration opens").fill(wall(now - 2 * DAY));
  await admin.getByLabel("Registration closes").fill(wall(now + 2 * DAY));
  await admin.getByLabel("Scoring starts").fill(wall(now - 2 * DAY));
  await admin.getByLabel("Scoring ends").fill(wall(now + 2 * DAY));
  await admin.getByRole("button", { name: "Create competition" }).click();
  const competitionId = await createdId(admin, "c", "/manage");
  await step(admin, competitionId, "Open registration", "Registration");

  // 2. The Player creates a Team; the Teammate asks to join and the Captain accepts.
  await player.goto(`/c/${competitionId}/teams/new`);
  await player.getByLabel("Name", { exact: true }).fill("Night Owls");
  await player.getByRole("button", { name: "Create team" }).click();
  const teamId = await createdId(player, "teams");

  await teammate.goto(`/c/${competitionId}/teams`);
  await teammate
    .getByRole("listitem")
    .filter({ hasText: "Night Owls" })
    .getByRole("button", { name: "Request" })
    .click();
  await teammate.getByRole("dialog").getByRole("button", { name: "Send" }).click();
  await expect(teammate.getByText("Requested", { exact: true })).toBeVisible();

  await player.goto(`/c/${competitionId}/teams/${teamId}/requests`);
  await player.getByRole("button", { name: "Accept" }).click();
  // The head count is live: the accept grows the Team in place.
  await expect(player.getByText(/^2 \/ \d+$/)).toBeVisible();

  // 3. The Competition starts.
  await step(admin, competitionId, "Start", "Active");

  // 4. The Player records an Entry with the Teammate on its roster, uploading
  //    their Evidence; the Teammate fulfils with their own; the Reviewer approves.
  await player.goto(`/c/${competitionId}/entries/new`);
  const roster = player.getByRole("group", { name: "Who took part" });
  await roster.getByRole("checkbox", { disabled: false }).check();
  await player.getByLabel("Your evidence").setInputFiles(image("creator.png"));
  await player.getByRole("button", { name: "Record entry" }).click();
  const entryId = await createdId(player, "entries");

  await teammate.goto(`/c/${competitionId}/entries/${entryId}`);
  await teammate.getByRole("button", { name: "Fulfil", exact: true }).click();
  const fulfil = teammate.getByRole("dialog");
  await fulfil.getByLabel("Your evidence").setInputFiles(image("teammate.png"));
  await fulfil.getByRole("button", { name: "Submit evidence" }).click();
  await expect(fulfil).toBeHidden();

  await admin.goto(`/c/${competitionId}/entries/${entryId}`);
  await admin
    .getByRole("group", { name: "Review" })
    .getByRole("button", { name: "Approve", exact: true })
    .click();
  const preview = await admin
    .getByRole("alertdialog")
    .getByText(/Approving awards \d+ points?/)
    .textContent();
  const entryAwards = Number(/awards (\d+) point/.exec(preview ?? "")?.[1]);
  expect(entryAwards).toBeGreaterThan(0);
  await confirm(admin, "Approve");
  await expect(admin.getByText("Entry approved.")).toBeVisible();

  // 5. The manager creates a Mission and opens it.
  await admin.goto(`/c/${competitionId}/manage/missions/new`);
  await admin.getByLabel("Title").fill("Rooftop sunrise");
  await admin.getByLabel("Criterion").fill("Watch the sunrise from a rooftop, together.");
  await admin.getByLabel("Starts").fill(wall(now - DAY));
  await admin.getByLabel("Ends").fill(wall(now + DAY));
  await admin.getByLabel("Points").fill(String(MISSION_POINTS));
  await admin.getByRole("button", { name: "Create mission" }).click();
  const missionId = await createdId(admin, "missions");
  await admin.getByRole("button", { name: "Open", exact: true }).click();
  await confirm(admin, "Open");
  await expect(admin.getByRole("button", { name: "Close", exact: true })).toBeVisible();

  // 6. The Player claims it, linking the Entry, with one Evidence image.
  await player.goto(`/c/${competitionId}/missions/${missionId}/claims/new`);
  await player.getByRole("group", { name: "Linked entries" }).getByRole("checkbox").check();
  await player.getByLabel("Your evidence").setInputFiles(image("claim.png"));
  await player.getByRole("button", { name: "Claim mission" }).click();
  const claimId = await createdId(player, "claims");

  // 7. The Reviewer approves the claim.
  await admin.goto(`/c/${competitionId}/missions/${missionId}/claims/${claimId}`);
  await admin
    .getByRole("group", { name: "Review" })
    .getByRole("button", { name: "Approve", exact: true })
    .click();
  await confirm(admin, "Approve");
  await expect(admin.getByText("Claim approved.")).toBeVisible();

  // 8. The manager ends the Competition.
  await step(admin, competitionId, "End", "Ended");

  // 9. The Final standings show the Team's total: the Entry's Awards plus the Mission's points.
  await player.goto(`/c/${competitionId}/standings`);
  await expect(player.getByRole("heading", { name: "Final standings" })).toBeVisible();
  const row = player.getByRole("listitem").filter({ hasText: "Night Owls" });
  await expect(row).toContainText(`${entryAwards + MISSION_POINTS} points`);
});
