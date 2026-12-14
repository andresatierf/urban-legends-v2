import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { clerkAppearance } from "./clerkAppearance";

const tokens = readFileSync(
  fileURLToPath(new URL("../../../../packages/tokens/tokens.css", import.meta.url)),
  "utf8",
);

test("every Clerk variable reads a Coupon token from tokens.css", () => {
  for (const [variable, value] of Object.entries(clerkAppearance.variables)) {
    const token = /^var\((--[a-z-]+)\)$/.exec(value)?.[1];
    expect(token, `${variable} is not a token reference`).toBeDefined();
    const defined = tokens.match(new RegExp(`^\\s*${token}:`, "gm")) ?? [];
    expect(defined.length, `${token} (${variable}) is not in tokens.css`).toBeGreaterThan(0);
  }
});

// Every CSS value in an element override, nested selectors included.
function values(style: object): string[] {
  return Object.values(style).flatMap((value: unknown) =>
    typeof value === "object" && value !== null ? values(value) : [String(value)],
  );
}

test("Clerk's elements are flat and read only Coupon tokens", () => {
  for (const [element, style] of Object.entries(clerkAppearance.elements)) {
    const all = values(style).join(" ");
    expect(all, `${element} draws a gradient`).not.toContain("gradient");
    expect(style, `${element} keeps Clerk's shadow`).toMatchObject({ boxShadow: "none" });
    for (const token of all.match(/--[a-z-]+/g) ?? []) {
      expect(tokens, `${token} (${element}) is not in tokens.css`).toMatch(
        new RegExp(`^\\s*${token}:`, "m"),
      );
    }
  }
});

test("the primary button is a --primary fill on --radius", () => {
  expect(clerkAppearance.elements.formButtonPrimary).toMatchObject({
    backgroundImage: "none",
    backgroundColor: "var(--primary)",
    borderRadius: "var(--radius)",
  });
});
