import { type Browser, expect, type Locator, type Page } from "@playwright/test";

// The steps of the MVP lifecycle, driven through the UI as each role would, shared by
// the lifecycle journey and the specs that need its data (axe, keyboard). Nothing is
// seeded behind the app's back: every row comes from the same forms a user fills.

const DAY = 24 * 60 * 60 * 1000;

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

export const PHONE = { width: 390, height: 844 };

/** A page in a fresh context for one role (or signed out, with no `storageState`). */
export async function rolePage(
  browser: Browser,
  storageState?: string,
  viewport?: { width: number; height: number },
): Promise<Page> {
  const context = await browser.newContext({
    ...(storageState === undefined ? {} : { storageState }),
    ...(viewport === undefined ? {} : { viewport }),
  });
  return context.newPage();
}

/**
 * Waits until the page shows content rather than a loading state: its `h1`, when it
 * has one (a bare not-found page has none), and no "Loading" text.
 */
export async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page
    .locator("h1")
    .first()
    .waitFor({ timeout: 15_000 })
    .catch(() => {});
  await page
    .waitForFunction(() => !/\bLoading\b/.test(document.body.innerText), null, { timeout: 15_000 })
    .catch(() => {});
}

/** Switches the theme the way the profile's Theme setting does, and the OS preference with it. */
export async function setTheme(page: Page, theme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.evaluate((dark) => {
    localStorage.setItem("theme", dark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", dark);
  }, theme === "dark");
  // Colour transitions (Clerk's card fades its background) finish before anything reads
  // the page, so axe never measures a surface halfway between the themes.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => !(a instanceof CSSTransition) || a.playState !== "running"),
  );
}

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
export async function step(page: Page, competitionId: string, action: string, status: string) {
  await page.goto(`/c/${competitionId}/manage`);
  await page.getByRole("button", { name: action, exact: true }).click();
  await confirm(page, "Confirm");
  await expect(page.getByRole("button", { name: action, exact: true })).toBeHidden();
  await expect(page.getByText(status, { exact: true }).first()).toBeVisible();
}

/** The Admin creates a draft Competition from the 2026 Preset and returns its id. */
export async function createCompetition(admin: Page, name: string): Promise<string> {
  const now = Date.now();
  await admin.goto("/competitions/new");
  await admin.getByRole("radio", { name: /2026/ }).check();
  await admin.getByLabel("Name", { exact: true }).fill(name);
  await admin.getByLabel("Registration opens").fill(wall(now - 2 * DAY));
  await admin.getByLabel("Registration closes").fill(wall(now + 2 * DAY));
  await admin.getByLabel("Scoring starts").fill(wall(now - 2 * DAY));
  await admin.getByLabel("Scoring ends").fill(wall(now + 2 * DAY));
  await admin.getByRole("button", { name: "Create competition" }).click();
  return createdId(admin, "c", "/manage");
}

/** A Player creates a Team, becoming its Captain, and returns its id. */
export async function createTeam(player: Page, competitionId: string, name: string) {
  await player.goto(`/c/${competitionId}/teams/new`);
  await player.getByLabel("Name", { exact: true }).fill(name);
  await player.getByRole("button", { name: "Create team" }).click();
  return createdId(player, "teams");
}

/** The "Request" button on `teamName`'s row of the Teams list. */
export function requestButton(page: Page, teamName: string): Locator {
  return page
    .getByRole("listitem")
    .filter({ hasText: teamName })
    .getByRole("button", { name: "Request" });
}

/** A Spectator asks to join `teamName` from the Teams list. */
export async function requestToJoin(page: Page, competitionId: string, teamName: string) {
  await page.goto(`/c/${competitionId}/teams`);
  await requestButton(page, teamName).click();
  await page.getByRole("dialog").getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Requested", { exact: true })).toBeVisible();
}

/** The Captain accepts the one pending JoinRequest, growing the Team to two. */
export async function acceptRequest(captain: Page, competitionId: string, teamId: string) {
  await captain.goto(`/c/${competitionId}/teams/${teamId}/requests`);
  await captain.getByRole("button", { name: "Accept" }).click();
  // The head count is live: the accept grows the Team in place.
  await expect(captain.getByText(/^2 \/ \d+$/)).toBeVisible();
}

/** The Player records an Entry with the Teammate on its roster and their own Evidence. */
export async function recordEntry(player: Page, competitionId: string): Promise<string> {
  await player.goto(`/c/${competitionId}/entries/new`);
  const roster = player.getByRole("group", { name: "Who took part" });
  await roster.getByRole("checkbox", { disabled: false }).check();
  await player.getByLabel("Your evidence").setInputFiles(image("creator.png"));
  await player.getByRole("button", { name: "Record entry" }).click();
  return createdId(player, "entries");
}

/** The Teammate fulfils their Participation in the Entry with their own Evidence. */
export async function fulfil(teammate: Page, competitionId: string, entryId: string) {
  await teammate.goto(`/c/${competitionId}/entries/${entryId}`);
  await teammate.getByRole("button", { name: "Confirm my part", exact: true }).click();
  const dialog = teammate.getByRole("dialog");
  await dialog.getByLabel("Your evidence").setInputFiles(image("teammate.png"));
  await dialog.getByRole("button", { name: "Submit evidence" }).click();
  await expect(dialog).toBeHidden();
}

/**
 * A started Competition named `name` whose Team (the Player captaining, the Teammate
 * on its roster) has one fully fulfilled, so pending, Entry; returns both ids.
 */
export async function pendingEntry(
  pages: { admin: Page; player: Page; teammate: Page },
  name: string,
) {
  const { competitionId, entryId } = await activeEntry(pages, name);
  await fulfil(pages.teammate, competitionId, entryId);
  return { competitionId, entryId };
}

/**
 * A started Competition `name` whose Team `team` (the Player, with the Teammate)
 * has just recorded an Entry the Teammate still has to fulfil.
 */
export async function activeEntry(
  pages: { admin: Page; player: Page; teammate: Page },
  name: string,
  team = "Night Owls",
) {
  const { admin, player, teammate } = pages;
  const competitionId = await createCompetition(admin, name);
  await step(admin, competitionId, "Open registration", "Registration");
  const teamId = await createTeam(player, competitionId, team);
  await requestToJoin(teammate, competitionId, team);
  await acceptRequest(player, competitionId, teamId);
  await step(admin, competitionId, "Start", "Active");
  const entryId = await recordEntry(player, competitionId);
  return { competitionId, entryId };
}

/**
 * The Reviewer approves what `path` shows from its Review group, in one action,
 * then waits for `approved`, the toast saying so. `beforeApprove` reads the page
 * first (what approving awards sits above the actions).
 */
export async function approve(
  reviewer: Page,
  path: string,
  approved: string,
  beforeApprove?: (page: Page) => Promise<void>,
) {
  await reviewer.goto(path);
  const button = reviewer
    .getByRole("group", { name: "Review" })
    .getByRole("button", { name: "Approve", exact: true });
  await button.waitFor();
  await beforeApprove?.(reviewer);
  await button.click();
  await expect(reviewer.getByText(approved)).toBeVisible();
}

/** The manager creates a Mission worth `points` and opens it, returning its id. */
export async function openMission(admin: Page, competitionId: string, points: number) {
  const now = Date.now();
  await admin.goto(`/c/${competitionId}/manage/missions/new`);
  await admin.getByLabel("Title").fill("Rooftop sunrise");
  await admin.getByLabel("Criterion").fill("Watch the sunrise from a rooftop, together.");
  await admin.getByLabel("Starts").fill(wall(now - DAY));
  await admin.getByLabel("Ends").fill(wall(now + DAY));
  await admin.getByLabel("Points").fill(String(points));
  await admin.getByRole("button", { name: "Create mission" }).click();
  const missionId = await createdId(admin, "missions");
  await admin.getByRole("button", { name: "Open", exact: true }).click();
  await confirm(admin, "Open");
  await expect(admin.getByRole("button", { name: "Close", exact: true })).toBeVisible();
  return missionId;
}

/** The Player claims the Mission, linking their Entry, with one Evidence image. */
export async function claimMission(player: Page, competitionId: string, missionId: string) {
  await player.goto(`/c/${competitionId}/missions/${missionId}/claims/new`);
  await player.getByRole("group", { name: "Linked entries" }).getByRole("checkbox").check();
  await player.getByLabel("Your evidence").setInputFiles(image("claim.png"));
  await player.getByRole("button", { name: "Claim mission" }).click();
  return createdId(player, "claims");
}
