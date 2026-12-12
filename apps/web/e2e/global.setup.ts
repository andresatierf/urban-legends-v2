import { createClerkClient } from "@clerk/backend";
import { clerk, clerkSetup, setupClerkTestingToken } from "@clerk/testing/playwright";
import { expect, type Page, test as setup } from "@playwright/test";
import { convex } from "./localConvex";
import { ADMIN_STATE, PLAYER_STATE, TEAMMATE_STATE } from "./storageState";

// Clerk's documented pattern: one serial worker, so the testing token
// `clerkSetup()` puts in the env is there for the sign-ins after it.
setup.describe.configure({ mode: "serial" });

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set; see the README's E2E section.`);
  return value;
}

setup("reset the local backend and the Clerk test users", async () => {
  const secretKey = requiredEnv("CLERK_SECRET_KEY");
  if (!secretKey.startsWith("sk_test_")) {
    throw new Error(
      "CLERK_SECRET_KEY must be a development instance key (sk_test_…); E2E never runs against production Clerk.",
    );
  }
  const emails = [
    requiredEnv("E2E_ADMIN_EMAIL"),
    requiredEnv("E2E_PLAYER_EMAIL"),
    requiredEnv("E2E_TEAMMATE_EMAIL"),
  ];
  for (const email of emails) {
    if (!email.includes("+clerk_test")) {
      throw new Error(
        `${email} must contain +clerk_test, so Clerk accepts the fixed sign-in code 424242.`,
      );
    }
  }

  await clerkSetup({ publishableKey: requiredEnv("VITE_CLERK_PUBLISHABLE_KEY") });

  const clerkClient = createClerkClient({ secretKey });
  for (const email of emails) {
    const { data } = await clerkClient.users.getUserList({ emailAddress: [email] });
    if (data.length === 0)
      await clerkClient.users.createUser({ emailAddress: [email], skipPasswordRequirement: true });
  }

  convex("run", "testing:clearAll");
});

// Signs in with the email code and waits for the signed-in shell, which only
// renders once `ensureCurrent` has written the User row. A fresh User's first
// landing provisions the row and saves their locale before the shell paints,
// which on a cold dev server takes well past the default 5 s.
async function signIn(page: Page, identifier: string) {
  await setupClerkTestingToken({ page });
  await page.goto("/sign-in");
  await clerk.signIn({ page, signInParams: { strategy: "email_code", identifier } });
  await page.goto("/");
  await expect(
    page.getByRole("complementary", { name: "Sidebar" }).locator('a[href="/profile"]'),
  ).toBeVisible({
    timeout: 30_000,
  });
}

setup("sign in the Admin", async ({ page }) => {
  await signIn(page, requiredEnv("E2E_ADMIN_EMAIL"));

  const clerkUserId = await page.evaluate(() => window.Clerk.user?.id);
  if (clerkUserId === undefined) throw new Error("signed in, but Clerk has no user id");
  convex("run", "systemRoles:bootstrapAdmin", JSON.stringify({ clerkUserId }));

  await page.context().storageState({ path: ADMIN_STATE });
});

setup("sign in the Player", async ({ page }) => {
  await signIn(page, requiredEnv("E2E_PLAYER_EMAIL"));
  await page.context().storageState({ path: PLAYER_STATE });
});

// A second Player, for the Team's other member in the lifecycle journey.
setup("sign in the Teammate", async ({ page }) => {
  await signIn(page, requiredEnv("E2E_TEAMMATE_EMAIL"));
  await page.context().storageState({ path: TEAMMATE_STATE });
});
