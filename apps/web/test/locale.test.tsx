import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { afterEach, expect, test, vi } from "vitest";
import { reloadPage } from "~/lib/reload";
import { renderAt } from "./renderAt";
import { seedFixtures, seedNotifications } from "./seed";

// Its own file: Paraglide's locale state and the cookie outlive a test.

// jsdom does not reload; the stub records that the page asked to.
vi.mock("~/lib/reload", () => ({ reloadPage: vi.fn() }));

afterEach(() => vi.mocked(reloadPage).mockReset());

const seedRita = (locale?: "en" | "pt") => (t: TestBackend) =>
  t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_pt",
      firstName: "Rita",
      clerkUpdatedAt: 1,
      updatedAt: 1,
      ...(locale !== undefined && { locale }),
    }),
  );

const rowOf = (t: TestBackend, userId: Id<"users">) => t.run((ctx) => ctx.db.get(userId));

const tick = () => new Promise((resolve) => setTimeout(resolve, 50));

test("a user whose stored locale is pt gets the pt cookie, and the page after the reload renders in pt", async () => {
  await renderAt("/profile", { as: "user_pt", seed: seedRita("pt") });
  await waitFor(() => expect(document.cookie).toContain("locale=pt"));

  // Stands in for the reload setLocale asks for, which jsdom does not perform.
  cleanup();
  await renderAt("/profile", { as: "user_pt", seed: seedRita("pt") });

  // The shell's switcher, in the rail and the phone header alike.
  expect((await screen.findAllByText("Todas as competições")).length).toBeGreaterThan(0);
});

test("a pt user's inbox renders its items in pt", async () => {
  const seed = async (t: TestBackend) => {
    const { c2026 } = await seedFixtures(t);
    await seedRita("pt")(t);
    await seedNotifications(t, "user_pt", [
      { competitionId: c2026, event: { kind: "competitionStarted" } },
    ]);
  };
  await renderAt("/inbox", { as: "user_pt", seed });
  await waitFor(() => expect(document.cookie).toContain("locale=pt"));

  // Stands in for the reload setLocale asks for, which jsdom does not perform.
  cleanup();
  await renderAt("/inbox", { as: "user_pt", seed });

  const main = within(await screen.findByRole("main"));
  expect(await main.findByText("Competição iniciada")).toBeTruthy();
  expect(main.getByText("Urban Legends 2026 começou.")).toBeTruthy();
  expect(main.queryByText("Competition started")).toBeNull();
});

test("a user with no stored locale keeps the browser's, and renders in English", async () => {
  await renderAt("/profile", { as: "user_pt", seed: seedRita() });

  expect((await screen.findAllByText("All competitions")).length).toBeGreaterThan(0);
  expect(document.cookie).not.toContain("locale=pt");
});

test("choosing Português on the profile saves it on the User before the page reloads into it", async () => {
  const { t, seeded } = await renderAt("/profile", { as: "user_pt", seed: seedRita("en") });
  let atReload: Promise<{ locale?: string } | null> | undefined;
  vi.mocked(reloadPage).mockImplementation(() => {
    atReload = rowOf(t, seeded);
  });

  const portugues = await screen.findByRole("radio", { name: "Português" });
  // findBy resolves at the commit, before LocaleSync's effect for the stored
  // "en" has run; a click landing in that gap would have it undo the switch.
  await tick();
  fireEvent.click(portugues);

  await waitFor(() => expect(reloadPage).toHaveBeenCalled());
  expect((await atReload)?.locale).toBe("pt");
  await tick();
  expect(reloadPage).toHaveBeenCalledTimes(1);
  expect(document.cookie).toContain("locale=pt");
});

test("signed out, the header and the rail offer a language toggle, which switches the page", async () => {
  await renderAt("/");

  const banner = (await screen.findAllByRole("banner"))[0]!;
  expect(within(banner).getByRole("group", { name: "Language" })).toBeTruthy();
  const sidebar = screen.getByRole("complementary", { name: "Sidebar" });
  expect(within(sidebar).getByRole("group", { name: "Language" })).toBeTruthy();

  fireEvent.click(within(banner).getByRole("button", { name: "PT" }));
  expect(document.cookie).toContain("locale=pt");
  expect(reloadPage).toHaveBeenCalledTimes(1);
});

test("signed out, /sign-in offers the language toggle", async () => {
  await renderAt("/sign-in");

  expect(await screen.findByRole("group", { name: "Language" })).toBeTruthy();
});

test("signed in, no language toggle shows: the profile holds the choice", async () => {
  await renderAt("/profile", { as: "user_pt", seed: seedRita("en") });

  await screen.findByRole("heading", { name: "Profile" });
  // The phone header; the PageHeader's <header> inside main is a banner to jsdom too.
  const header = screen.getAllByRole("banner")[0]!;
  expect(within(header).queryByRole("group", { name: "Language" })).toBeNull();
  const sidebar = screen.getByRole("complementary", { name: "Sidebar" });
  expect(within(sidebar).queryByRole("group", { name: "Language" })).toBeNull();

  cleanup();
  // No locale, so the first-sign-in write marks the moment the session is signed in.
  const { t, seeded } = await renderAt("/sign-in", { as: "user_pt", seed: seedRita() });
  await waitFor(async () => expect((await rowOf(t, seeded))?.locale).toBe("en"));
  expect(screen.queryByRole("button", { name: "EN" })).toBeNull();
  expect(screen.queryByRole("button", { name: "PT" })).toBeNull();
});

test("a User's first signed-in page stores the page's locale on them, once, and leaves the timezone alone", async () => {
  document.cookie = "locale=pt; path=/";
  const { t, seeded } = await renderAt("/profile", { as: "user_pt", seed: seedRita() });

  await waitFor(async () => expect((await rowOf(t, seeded))?.locale).toBe("pt"));
  expect((await rowOf(t, seeded))?.timezone).toBeUndefined();
  expect(reloadPage).not.toHaveBeenCalled();

  await t.run((ctx) => ctx.db.patch(seeded, { locale: undefined }));
  await tick();
  expect((await rowOf(t, seeded))?.locale).toBeUndefined();
});

test("a User who has a locale gets no write", async () => {
  const { t, seeded } = await renderAt("/profile", { as: "user_pt", seed: seedRita("en") });

  await screen.findByRole("heading", { name: "Profile" });
  await tick();
  const row = await rowOf(t, seeded);
  expect(row?.locale).toBe("en");
  expect(row?.updatedAt).toBe(1);
});
