import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectAxeBaseline, finishAxeBaseline } from "./axe";
import {
  acceptRequest,
  approve,
  claimMission,
  createCompetition,
  createTeam,
  fulfil,
  openMission,
  PHONE,
  recordEntry,
  requestButton,
  requestToJoin,
  rolePage,
  settle,
  step,
} from "./journey";
import { ADMIN_STATE, PLAYER_STATE, TEAMMATE_STATE } from "./storageState";

// Every route in the web screen tree (docs/layouts/web.md), as each role sees it with
// seeded data, plus one open overlay of each type, scanned by axe in light and dark,
// EN only, against the baseline (e2e/axe.ts). The data is built through the UI on the
// harness's cleared backend, as in the lifecycle journey: the Admin manages and
// reviews, the Player captains, the Teammate starts as a Spectator and then joins.
//
// Keys read "route · role", plus " · overlay" with one open. Role names follow
// docs/layouts/web.md: a Spectator has no Team, a Captain leads one, a Player is in one.

test.use({ actionTimeout: 30_000 });
test.describe.configure({ timeout: 20 * 60_000 });

const TEAM = "Night Owls";

/** Loads `path` (when given), waits for its content and scans it under `key`. */
async function scan(page: Page, key: string, path?: string, exclude?: string[]) {
  await test.step(key, async () => {
    if (path !== undefined) await page.goto(path);
    await settle(page);
    await expectAxeBaseline(page, key, exclude);
  });
}

// Clerk's development instance draws a "Development mode" overlay (a dotted warning
// pattern) behind the footer's "Secured by" and "Development mode" lines. axe reads
// the overlay as their background and reports color-contrast; a production instance
// renders no overlay, so this excludes nothing there. See
// docs/design/enforcement.md#axe-on-web.
const CLERK_DEV_OVERLAY = ["[data-clerk-dev-mode-overlay] ~ *"];

/**
 * Opens an overlay with `open` and scans the page with it open. Then Esc closes it,
 * except a toast, which closes itself.
 */
async function scanOpen(
  page: Page,
  key: string,
  open: () => Promise<Locator>,
  closeWithEsc = true,
) {
  await test.step(key, async () => {
    const overlay = await open();
    await expect(overlay).toBeVisible();
    await expectAxeBaseline(page, key);
    if (!closeWithEsc) return;
    await page.keyboard.press("Escape");
    await expect(overlay).toBeHidden();
  });
}

test("axe: every route and overlay, light and dark, against the baseline", async ({ browser }) => {
  const anon = await rolePage(browser);
  const admin = await rolePage(browser, ADMIN_STATE);
  const player = await rolePage(browser, PLAYER_STATE);
  const teammate = await rolePage(browser, TEAMMATE_STATE);

  // Outside a Competition, before any exists.
  await scan(anon, "/ · signed out", "/");
  await scan(anon, "/sign-in · signed out", "/sign-in", CLERK_DEV_OVERLAY);
  await scan(anon, "/sign-up · signed out", "/sign-up", CLERK_DEV_OVERLAY);
  await scan(anon, "/account-deleted · signed out", "/account-deleted");
  await scan(anon, "unmatched path · signed out", "/no/such/route");
  await scan(admin, "/competitions/new · admin", "/competitions/new");
  await scan(player, "/competitions/new · player (forbidden)", "/competitions/new");
  await scan(player, "/admin/users · player (forbidden)", "/admin/users");

  // Registration: the Teammate looks around as a Spectator, then asks to join.
  const competitionId = await createCompetition(admin, "Axe Cup");
  const C = `/c/${competitionId}`;
  await step(admin, competitionId, "Open registration", "Registration");
  await scan(teammate, "/c/:id/teams · spectator (empty)", `${C}/teams`);
  await scan(teammate, "/c/:id/teams/new · spectator", `${C}/teams/new`);
  const teamId = await createTeam(player, competitionId, TEAM);
  const T = `${C}/teams/${teamId}`;
  await scan(teammate, "/c/:id · spectator", C);
  await scan(teammate, "/c/:id/teams · spectator", `${C}/teams`);
  await scanOpen(teammate, "/c/:id/teams · spectator · Dialog", async () => {
    await requestButton(teammate, TEAM).click();
    return teammate.getByRole("dialog");
  });
  await requestToJoin(teammate, competitionId, TEAM);
  await scan(player, "/c/:id/teams/:teamId/requests · captain", `${T}/requests`);
  await acceptRequest(player, competitionId, teamId);

  // Active: an Entry and a MissionClaim, each pending and then approved.
  await step(admin, competitionId, "Start", "Active");
  await scan(player, "/c/:id/entries/new · captain", `${C}/entries/new`);
  const entryId = await recordEntry(player, competitionId);
  const E = `${C}/entries/${entryId}`;
  await scan(teammate, "/c/:id/entries/:entryId · player (to fulfil)", E);
  await fulfil(teammate, competitionId, entryId);
  await scan(admin, "/c/:id/review/entries · reviewer", `${C}/review/entries`);
  await scan(admin, "/c/:id/entries/:entryId · reviewer", E);
  await approve(admin, E, "Entry approved.");
  await scanOpen(
    admin,
    "/c/:id/entries/:entryId · reviewer · toast",
    async () => {
      const toast = admin.locator("[data-sonner-toast]").filter({ hasText: "Entry approved." });
      // Hovering the toast pauses its timer, so it stays up for both themes' scans.
      await toast.hover();
      return toast;
    },
    false,
  );

  await scan(admin, "/c/:id/manage/missions/new · manager", `${C}/manage/missions/new`);
  const missionId = await openMission(admin, competitionId, 7);
  const M = `${C}/missions/${missionId}`;
  await scan(
    admin,
    "/c/:id/manage/missions/:missionId · manager",
    `${C}/manage/missions/${missionId}`,
  );
  await scan(player, "/c/:id/missions/:missionId · captain", M);
  await scan(player, "/c/:id/missions/:missionId/claims/new · captain", `${M}/claims/new`);
  const claimId = await claimMission(player, competitionId, missionId);
  const CL = `${M}/claims/${claimId}`;
  await scan(player, "/c/:id/missions/:missionId/claims/:claimId · captain (pending)", CL);
  await scan(admin, "/c/:id/review/claims · reviewer", `${C}/review/claims`);
  await scan(admin, "/c/:id/missions/:missionId/claims/:claimId · reviewer", CL);
  await approve(admin, CL, "Claim approved.");

  // Every other route, with the Ledger, Standings and Inbox now holding rows.
  await scan(admin, "/ · admin (all competitions)", "/?all=true");
  await scan(admin, "/admin/users · admin", "/admin/users");
  await scan(admin, "/inbox · admin", "/inbox");
  await scan(admin, "/profile · admin", "/profile");
  await scan(admin, "/c/:id · manager", C);
  await scan(admin, "/c/:id/manage · manager", `${C}/manage`);
  await scan(admin, "/c/:id/manage/configuration · manager", `${C}/manage/configuration`);
  await scan(admin, "/c/:id/manage/missions · manager", `${C}/manage/missions`);
  await scan(admin, "/c/:id/manage/roles · manager", `${C}/manage/roles`);
  await scan(admin, "/c/:id/manage/ledger · manager", `${C}/manage/ledger`);
  await scan(admin, "/c/:id/missions/:missionId · reviewer", M);

  await scan(player, "/inbox · captain", "/inbox");
  await scan(player, "/profile · captain", "/profile");
  await scan(player, "/c/:id · captain", C);
  await scan(player, "/c/:id/entries · captain", `${C}/entries`);
  await scan(player, "/c/:id/entries/:entryId · captain", E);
  await scan(player, "/c/:id/missions · captain", `${C}/missions`);
  await scan(player, "/c/:id/missions/:missionId/claims/:claimId · captain", CL);
  await scan(player, "/c/:id/teams · captain", `${C}/teams`);
  await scan(player, "/c/:id/teams/:teamId · captain", T);
  await scan(player, "/c/:id/teams/:teamId/entries · captain", `${T}/entries`);
  await scan(player, "/c/:id/standings · captain", `${C}/standings`);
  await scan(player, "/c/:id/manage · captain (forbidden)", `${C}/manage`);
  await scan(player, "/c/:id/teams/:teamId · captain (unknown team)", `${C}/teams/doesnotexist`);
  await scan(teammate, "/c/:id/teams/:teamId · player", T);

  await scan(anon, "/ · signed out (one competition)", "/");
  await scan(anon, "/c/:id · signed out", C);
  await scan(anon, "/c/:id/standings · signed out", `${C}/standings`);
  await scan(anon, "/c/:id/teams · signed out", `${C}/teams`);
  await scan(anon, "/c/:id/teams/:teamId · signed out", T);
  await scan(anon, "/c/:id/teams/:teamId/entries · signed out", `${T}/entries`);
  await scan(anon, "/c/:id/missions · signed out", `${C}/missions`);
  await scan(anon, "/c/:id/missions/:missionId · signed out", M);
  await scan(anon, "/c/:id · signed out (unknown competition)", "/c/doesnotexist");

  // One open overlay of each remaining type.
  await player.goto(T);
  await settle(player);
  await scanOpen(player, "/c/:id/teams/:teamId · captain · Menu", async () => {
    await player.getByRole("button", { name: /^Actions for/ }).click();
    return player.getByRole("menu");
  });

  await admin.goto("/profile");
  await settle(admin);
  await scanOpen(admin, "/profile · admin · Combobox", async () => {
    await admin.getByRole("combobox", { name: "Display timezone" }).click();
    await admin.keyboard.press("ArrowDown");
    return admin.getByRole("listbox");
  });

  await admin.goto(`${C}/manage/ledger`);
  await settle(admin);
  await scanOpen(admin, "/c/:id/manage/ledger · manager · Select", async () => {
    await admin.locator("main").getByRole("combobox", { name: "Team" }).click();
    return admin.getByRole("listbox");
  });

  const phone = await rolePage(browser, PLAYER_STATE, PHONE);
  await scan(phone, "/c/:id · captain (phone)", C);
  await scanOpen(phone, "/c/:id · captain (phone) · Drawer", async () => {
    await phone.getByRole("button", { name: "Menu" }).click();
    return phone.getByRole("dialog");
  });

  finishAxeBaseline();
  for (const page of [anon, admin, player, teammate, phone]) await page.context().close();
});
