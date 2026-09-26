import { cleanup, screen, waitFor } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { expect, test } from "vitest";
import { renderAt } from "./renderAt";

// Its own file: Paraglide's locale state and the cookie outlive a test.

const seedRita = (locale?: "pt") => (t: TestBackend) =>
  t.run((ctx) =>
    ctx.db.insert("users", {
      clerkUserId: "user_pt",
      firstName: "Rita",
      clerkUpdatedAt: 1,
      updatedAt: 1,
      ...(locale !== undefined && { locale }),
    }),
  );

test("a user whose stored locale is pt gets the pt cookie, and the page after the reload renders in pt", async () => {
  await renderAt("/home", { as: "user_pt", seed: seedRita("pt") });
  await waitFor(() => expect(document.cookie).toContain("locale=pt"));

  // Stands in for the reload setLocale asks for, which jsdom does not perform.
  cleanup();
  await renderAt("/home", { as: "user_pt", seed: seedRita("pt") });

  expect(await screen.findByText("Sessão iniciada como Rita")).toBeTruthy();
});

test("a user with no stored locale keeps the browser's, and renders in English", async () => {
  await renderAt("/home", { as: "user_pt", seed: seedRita() });

  expect(await screen.findByText("Signed in as Rita")).toBeTruthy();
  expect(document.cookie).not.toContain("locale=pt");
});
