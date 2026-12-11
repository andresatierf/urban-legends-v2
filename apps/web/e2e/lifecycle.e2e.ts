import { type Browser, expect, type Page, test } from "@playwright/test";
import { pendingEntry, approve, claimMission, openMission, step } from "./journey";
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

const MISSION_POINTS = 7;

// Each role's page, so a failure can attach what every role was looking at.
const pages = new Map<string, Page>();

async function signedIn(browser: Browser, role: string, storageState: string): Promise<Page> {
  const context = await browser.newContext({ storageState });
  const page = await context.newPage();
  pages.set(role, page);
  return page;
}

test.afterEach(async () => {
  const testInfo = test.info();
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

test("the MVP lifecycle: 2026 Preset to Final standings", async ({ browser }) => {
  const admin = await signedIn(browser, "admin", ADMIN_STATE);
  const player = await signedIn(browser, "player", PLAYER_STATE);
  const teammate = await signedIn(browser, "teammate", TEAMMATE_STATE);

  // 1–4. The Admin creates a Competition from the 2026 Preset and opens registration;
  //    the Player creates a Team, the Teammate asks to join and the Captain accepts;
  //    the Competition starts; the Player records an Entry with the Teammate on its
  //    roster and the Teammate fulfils it. Then the Reviewer approves.
  const { competitionId, entryId } = await pendingEntry(
    { admin, player, teammate },
    "Lifecycle Cup",
  );
  let entryAwards = 0;
  await approve(
    admin,
    `/c/${competitionId}/entries/${entryId}`,
    "Entry approved.",
    async (dialog) => {
      const preview = await dialog.getByText(/Approving awards \d+ points?/).textContent();
      entryAwards = Number(/awards (\d+) point/.exec(preview ?? "")?.[1]);
    },
  );
  expect(entryAwards).toBeGreaterThan(0);

  // 5. The manager creates a Mission and opens it.
  const missionId = await openMission(admin, competitionId, MISSION_POINTS);

  // 6. The Player claims it, linking the Entry, with one Evidence image.
  const claimId = await claimMission(player, competitionId, missionId);

  // 7. The Reviewer approves the claim.
  await approve(
    admin,
    `/c/${competitionId}/missions/${missionId}/claims/${claimId}`,
    "Claim approved.",
  );

  // 8. The manager ends the Competition.
  await step(admin, competitionId, "End", "Ended");

  // 9. The Final standings show the Team's total: the Entry's Awards plus the Mission's points.
  await player.goto(`/c/${competitionId}/standings`);
  await expect(player.getByRole("heading", { name: "Final standings" })).toBeVisible();
  const row = player.getByRole("listitem").filter({ hasText: "Night Owls" });
  await expect(row).toContainText(`${entryAwards + MISSION_POINTS} points`);
});
