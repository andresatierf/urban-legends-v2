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
