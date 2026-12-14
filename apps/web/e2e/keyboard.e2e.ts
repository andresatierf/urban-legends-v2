import { type Browser, expect, test } from "@playwright/test";
import {
  activeEntry,
  createCompetition,
  createTeam,
  pendingEntry,
  PHONE,
  rolePage,
  setTheme,
  settle,
  step,
} from "./journey";
import {
  expectFirstInvalidFocused,
  expectFocusNotOnBody,
  expectFocusRing,
  expectInsetHighlight,
  expectNoShortcut,
  expectRouteChange,
  expectSkipLink,
} from "./keyboard";
import { ADMIN_STATE, PLAYER_STATE, TEAMMATE_STATE } from "./storageState";

// The web keyboard contract (docs/design/accessibility-web.md), one case per assertion
// with the helpers in e2e/keyboard.ts. A case the app does not pass yet is `fixme`,
// naming the ticket that makes it pass; that ticket flips it on and adds its own
// family's representative route.

test.use({ actionTimeout: 30_000 });

test.describe("shell", () => {
  test.use({ storageState: PLAYER_STATE });

  test("the skip link is the first Tab stop and lands in main", async ({ page }) => {
    await page.goto("/profile");
    await settle(page);
    await expectSkipLink(page);
  });

  test("a route change focuses the h1 and sets the title", async ({ page }) => {
    await page.goto("/profile");
    await settle(page);
    const rail = page.getByRole("complementary", { name: "Sidebar" });
    await expectRouteChange(
      page,
      rail.getByRole("link", { name: /^Inbox/ }),
      "Inbox · Urban Legends",
    );
  });

  test("closing the phone drawer with Esc returns focus to its opener", async ({ browser }) => {
    const page = await rolePage(browser, PLAYER_STATE, PHONE);
    await page.goto("/profile");
    await settle(page);
    const opener = page.getByRole("button", { name: "Menu" });
    await opener.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expectFocusNotOnBody(page);
    await expect(opener).toBeFocused();
    await page.context().close();
  });

  test.fixme("the focus ring is 2px, offset 2px and 3:1 in both themes (#269, #271)", async ({
    page,
  }) => {
    await page.goto("/profile");
    await settle(page);
    for (const theme of ["light", "dark"] as const) {
      await setTheme(page, theme);
      await expectFocusRing(page, page.getByRole("button", { name: "Sign out" }));
    }
  });

  test("a highlighted Menu item shows the inset ring", async ({ page }) => {
    await page.goto("/profile");
    await settle(page);
    const rail = page.getByRole("complementary", { name: "Sidebar" });
    await rail.getByRole("button", { name: /All competitions/ }).focus();
    await page.keyboard.press("Enter");
    await expectInsetHighlight(page, page.getByRole("menu"));
    await page.keyboard.press("Escape");
    await expectFocusNotOnBody(page);
  });

  test("a highlighted Combobox item shows the inset ring", async ({ page }) => {
    await page.goto("/profile");
    await settle(page);
    await page.getByRole("combobox", { name: "Display timezone" }).click();
    await expectInsetHighlight(page, page.getByRole("listbox"));
  });
});

// Lists (#279): the Team's Entries, grouped by what the viewer owes.
test.describe("lists", () => {
  test("the Entries list: skip link, then the rail link focuses its h1 and titles it", async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const admin = await rolePage(browser, ADMIN_STATE);
    const competitionId = await createCompetition(admin, "Keyboard Lists Cup");
    await step(admin, competitionId, "Open registration", "Registration");
    const player = await rolePage(browser, PLAYER_STATE);
    await createTeam(player, competitionId, "Keyboard Listers");
    await step(admin, competitionId, "Start", "Active");

    await player.goto(`/c/${competitionId}/teams`);
    await settle(player);
    await expectSkipLink(player);
    const rail = player.getByRole("complementary", { name: "Sidebar" });
    await expectRouteChange(
      player,
      rail.getByRole("link", { name: "Entries" }),
      "Entries · Keyboard Lists Cup · Urban Legends",
    );
    await expect(player.getByText("No entries yet. Record your team's first one.")).toBeVisible();
    // The next stop after the h1 is the page's one action.
    await player.keyboard.press("Tab");
    await expect(player.getByRole("link", { name: "Record entry" })).toBeFocused();
    await expectFocusNotOnBody(player);
    await admin.context().close();
    await player.context().close();
  });
});

test.describe("forms", () => {
  test.use({ storageState: ADMIN_STATE });

  test("submitting empty focuses the first invalid field", async ({ page }) => {
    await page.goto("/competitions/new");
    await settle(page);
    const form = page.locator("main form");
    await expectFirstInvalidFocused(form, form.getByRole("button", { name: "Create competition" }));
    await expect(form.getByRole("textbox", { name: "Name" })).toBeFocused();
  });

  test("a date field shows the focus ring in both themes", async ({ page }) => {
    await page.goto("/competitions/new");
    await settle(page);
    for (const theme of ["light", "dark"] as const) {
      await setTheme(page, theme);
      await expectFocusRing(page, page.getByLabel("Registration opens"));
    }
  });

  test("a highlighted Select item shows the inset ring", async ({ page }) => {
    const competitionId = await createCompetition(page, "Keyboard Select Cup");
    await page.goto(`/c/${competitionId}/manage/ledger`);
    await settle(page);
    const team = page.locator("main").getByRole("combobox", { name: "Team" });
    await team.focus();
    await page.keyboard.press("Enter");
    await expectInsetHighlight(page, page.getByRole("listbox"));
  });

  test("removing a Tier hands focus to the next row's Actions, never to <body>", async ({
    page,
  }) => {
    const competitionId = await createCompetition(page, "Keyboard Tiers Cup");
    await page.goto(`/c/${competitionId}/manage/configuration`);
    await settle(page);
    const tiers = page.getByRole("region", { name: "Tiers" });
    const actions = tiers.getByRole("button", { name: /^Actions for / });
    const next = await actions.nth(1).getAttribute("aria-label");
    await actions.first().focus();
    await page.keyboard.press("Enter");
    await page.getByRole("menuitem", { name: "Remove" }).press("Enter");
    await expectFocusNotOnBody(page);
    await expect(tiers.getByRole("button", { name: next! })).toBeFocused();
  });

  test("Alt+T does nothing, even with a toast up", async ({ page }) => {
    const competitionId = await createCompetition(page, "Keyboard Toast Cup");
    await page.goto(`/c/${competitionId}/manage`);
    await settle(page);
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText("Details saved.")).toBeVisible();
    await expectNoShortcut(page, "Alt+T");
  });
});

// Detail pages (#280): the representative route is the Entry page.
test.describe("detail", () => {
  test("the Entry page: skip link, Confirm my part's dialog returns focus, back link lands on the h1", async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const { admin, player, teammate } = await threeRoles(browser);
    const { competitionId, entryId } = await activeEntry(
      { admin, player, teammate },
      "Keyboard Detail Cup",
      "Keyboard Owls",
    );
    const entryPath = `/c/${competitionId}/entries/${entryId}`;

    // The Teammate still owes their part: Confirm my part is the header's one action.
    await teammate.goto(entryPath);
    await settle(teammate);
    await expectSkipLink(teammate);
    const fulfil = teammate
      .locator("main")
      .getByRole("button", { name: "Confirm my part", exact: true });
    await fulfil.focus();
    await teammate.keyboard.press("Enter");
    const dialog = teammate.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await teammate.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expectFocusNotOnBody(teammate);
    await expect(fulfil).toBeFocused();

    // A Reviewer's back link goes to the Team's page, whose h1 takes focus.
    await admin.goto(entryPath);
    await settle(admin);
    await expectRouteChange(
      admin,
      admin.locator("main").getByRole("link", { name: "Keyboard Owls" }),
      "Keyboard Owls · Keyboard Detail Cup · Urban Legends",
    );

    for (const page of [admin, player, teammate]) await page.context().close();
  });
});

// The Ledger family's representative route: manage/ledger.
test.describe("ledger", () => {
  test.use({ storageState: ADMIN_STATE });

  test("the Ledger: h1 focus and title, Post adjustment's first invalid field, Esc back to Post", async ({
    page,
    browser,
  }) => {
    const competitionId = await createCompetition(page, "Keyboard Ledger Cup");
    await step(page, competitionId, "Open registration", "Registration");
    const player = await rolePage(browser, PLAYER_STATE);
    await createTeam(player, competitionId, "Ledger Owls");
    await player.context().close();

    await page.goto(`/c/${competitionId}/manage`);
    await settle(page);
    const rail = page.getByRole("complementary", { name: "Sidebar" });
    await expectRouteChange(
      page,
      rail.getByRole("link", { name: "Ledger" }),
      "Ledger · Keyboard Ledger Cup · Urban Legends",
    );
    await settle(page);

    const post = page.locator("main").getByRole("button", { name: "Post adjustment" });
    await post.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Post adjustment" });
    await expect(dialog).toBeVisible();
    const form = dialog.locator("form");
    await expectFirstInvalidFocused(form, form.getByRole("button", { name: "Post adjustment" }));
    await expect(form.getByRole("textbox", { name: "Points" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expectFocusNotOnBody(page);
    await expect(post).toBeFocused();
  });
});

test.describe("standings", () => {
  test("Standings: route change, the lead's jump to the Team's row, and the row ring", async ({
    browser,
  }) => {
    const admin = await rolePage(browser, ADMIN_STATE);
    const competitionId = await createCompetition(admin, "Keyboard Standings Cup");
    await step(admin, competitionId, "Open registration", "Registration");
    await admin.context().close();

    const page = await rolePage(browser, PLAYER_STATE);
    await createTeam(page, competitionId, "Keyboard Owls");
    await page.goto(`/c/${competitionId}`);
    await settle(page);
    const rail = page.getByRole("complementary", { name: "Sidebar" });
    await expectRouteChange(
      page,
      rail.getByRole("link", { name: "Standings" }),
      "Standings · Keyboard Standings Cup · Urban Legends",
    );

    const main = page.locator("main");
    await expect(main.getByText(/^Your team is #1\./)).toBeVisible();
    await main.getByRole("link", { name: "Show in standings" }).focus();
    await page.keyboard.press("Enter");
    const row = main.getByRole("listitem").getByRole("link", { name: "Keyboard Owls" });
    await expect(row).toBeFocused();
    await expectFocusNotOnBody(page);

    for (const theme of ["light", "dark"] as const) {
      await setTheme(page, theme);
      await expectFocusRing(page, row);
    }
    await page.context().close();
  });
});

// The Review queues family's representative route: the Entries queue as a split pane from
// `lg`, its list and item pages on a phone (docs/design/screens.md#review-queues-split-pane).
test.describe("review queues", () => {
  test("the queue keeps focus on the page through selecting, reviewing and phone pages", async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const { admin, player, teammate } = await threeRoles(browser);
    const { competitionId } = await pendingEntry(
      { admin, player, teammate },
      "Keyboard Review Cup",
    );
    const queue = `/c/${competitionId}/review/entries`;

    // Phone: the list is the page; Enter on a row opens the item and focuses its heading.
    const phone = await rolePage(browser, ADMIN_STATE, PHONE);
    await phone.goto(queue);
    await settle(phone);
    const phoneRow = phone.getByRole("list", { name: "Entries to review" }).getByRole("link");
    await phoneRow.focus();
    await phone.keyboard.press("Enter");
    await expect(phone.getByRole("heading", { level: 2 })).toBeFocused();
    await phone.getByRole("link", { name: "Back to the queue" }).focus();
    await phone.keyboard.press("Enter");
    await expect(phoneRow).toBeFocused();
    await phone.context().close();

    // From lg: the oldest item is shown beside the queue; its row is current and has no actions.
    await admin.goto(queue);
    await settle(admin);
    await expect(admin).toHaveTitle("Review entries · Keyboard Review Cup · Urban Legends");
    const list = admin.getByRole("list", { name: "Entries to review" });
    await expect(list.getByRole("link")).toHaveAttribute("aria-current", "page");
    await expect(list.getByRole("button")).toHaveCount(0);
    await list.getByRole("link").focus();
    await admin.keyboard.press("Enter");
    await expect(list.getByRole("link")).toBeFocused();

    // The shortcuts are announced on the buttons and shown under the queue.
    const approve = admin
      .getByRole("group", { name: "Review" })
      .getByRole("button", { name: "Approve", exact: true });
    await expect(approve).toHaveAttribute("aria-keyshortcuts", "A");
    await expect(admin.getByText("next, previous")).toBeVisible();

    // R opens Reject's reason Dialog; typing an A in it is text, not a shortcut; Esc closes it.
    await admin.keyboard.press("r");
    const reject = admin.getByRole("dialog", { name: "Reject this entry" });
    await expect(reject.getByLabel("Reason")).toBeFocused();
    await admin.keyboard.press("a");
    await expect(reject.getByLabel("Reason")).toHaveValue("a");
    await admin.keyboard.press("Escape");
    await expect(reject).toBeHidden();

    // A approves at once: the last item leaves, it says so, Undo is offered, and focus stays on the page.
    await list.getByRole("link").focus();
    await admin.keyboard.press("a");
    await expect(
      admin.getByRole("status").filter({ hasText: "Approved Night Owls · " }),
    ).toContainText("Nothing left to review.");
    await expect(admin.getByText(/^Nothing to review\./)).toBeVisible();
    await expectFocusNotOnBody(admin);

    // Undo from the keyboard: its line takes focus and says the approval is undone.
    await admin.getByRole("button", { name: "Undo" }).focus();
    await admin.keyboard.press("Enter");
    await expect(admin.getByText(/^Approval undone: Night Owls · /)).toBeFocused();
    await expectFocusNotOnBody(admin);
    for (const page of [admin, player, teammate]) await page.context().close();
  });
});

/** The Admin, Player and Teammate, each signed in on a page of their own. */
async function threeRoles(browser: Browser) {
  return {
    admin: await rolePage(browser, ADMIN_STATE),
    player: await rolePage(browser, PLAYER_STATE),
    teammate: await rolePage(browser, TEAMMATE_STATE),
  };
}
