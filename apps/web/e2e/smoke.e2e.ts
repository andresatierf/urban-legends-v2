import { expect, test } from "@playwright/test";
import { LOCAL_CONVEX_URL } from "./localConvex";
import { ADMIN_STATE, PLAYER_STATE } from "./storageState";

const LOCAL_CONVEX_WS = LOCAL_CONVEX_URL.replace(/^http/, "ws");

for (const [role, storageState] of [
  ["Admin", ADMIN_STATE],
  ["Player", PLAYER_STATE],
] as const) {
  test.describe(role, () => {
    test.use({ storageState });

    test("lands signed in, talking to the local backend only", async ({ page, baseURL }) => {
      // Every socket but Vite's own HMR one, which goes back to the dev server.
      const devServer = new URL(baseURL!).host;
      const sockets: string[] = [];
      page.on("websocket", (socket) => {
        if (new URL(socket.url()).host !== devServer) sockets.push(socket.url());
      });

      await page.goto("/");

      const sidebar = page.getByRole("complementary", { name: "Sidebar" });
      await expect(sidebar.locator('a[href="/profile"]')).toBeVisible();
      await expect(sidebar.getByRole("link", { name: "Sign in" })).toHaveCount(0);

      expect(sockets.length).toBeGreaterThan(0);
      for (const url of sockets) {
        expect(url.startsWith(LOCAL_CONVEX_WS), url).toBe(true);
        expect(new URL(url).hostname.endsWith(".convex.cloud"), url).toBe(false);
      }
    });
  });
}
