import { describe, expect, test } from "bun:test";
import { cn } from "./utils";

// The type, weight and elevation steps come from styles.css, so `cn` must know their groups.
describe("cn with the design scales", () => {
  test.each(["caption", "body", "lead", "title", "heading"])(
    "keeps text-%s beside a text colour",
    (step) => {
      expect(cn(`text-${step}`, "text-muted-foreground")).toBe(
        `text-${step} text-muted-foreground`,
      );
    },
  );

  test("a later type step replaces an earlier one", () => {
    expect(cn("text-body", "text-title")).toBe("text-title");
  });

  test("a later weight replaces an earlier one", () => {
    expect(cn("font-regular", "font-semibold")).toBe("font-semibold");
  });

  test("shadow-none replaces the elevation", () => {
    expect(cn("shadow-elevation", "shadow-none")).toBe("shadow-none");
  });
});
