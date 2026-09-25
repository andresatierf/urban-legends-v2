import { describe, expect, test } from "bun:test";
import { resolveLocale } from "./resolveLocale";

describe("resolveLocale", () => {
  test("User.locale beats the mirror, the mirror beats the preference, and en is the last resort", () => {
    expect(resolveLocale({ user: "pt", mirror: "en", preferred: ["en"] })).toBe("pt");
    expect(resolveLocale({ user: null, mirror: "pt", preferred: ["en"] })).toBe("pt");
    expect(resolveLocale({ user: undefined, mirror: undefined, preferred: ["pt"] })).toBe("pt");
    expect(resolveLocale({})).toBe("en");
  });

  test("takes the first supported entry of the preference list", () => {
    expect(resolveLocale({ preferred: ["fr", "pt", "en"] })).toBe("pt");
  });

  test("normalises regional and mixed-case tags to the bare supported tag", () => {
    expect(resolveLocale({ user: "pt-BR" })).toBe("pt");
    expect(resolveLocale({ user: "EN-gb", mirror: "pt" })).toBe("en");
    expect(resolveLocale({ mirror: "PT" })).toBe("pt");
    expect(resolveLocale({ preferred: ["pt_PT"] })).toBe("pt");
  });

  test("skips an unsupported tag in every position rather than selecting it", () => {
    expect(resolveLocale({ user: "fr", mirror: "pt" })).toBe("pt");
    expect(resolveLocale({ mirror: "fr", preferred: ["pt"] })).toBe("pt");
    expect(resolveLocale({ user: "fr", mirror: "de", preferred: ["es", "fr-CA"] })).toBe("en");
  });

  test("skips malformed values in every position rather than throwing", () => {
    for (const bad of ["", "   ", "garbage", "pt-", "-pt", "p", "pt BR", "💥"]) {
      expect(resolveLocale({ user: bad, mirror: "pt" })).toBe("pt");
      expect(resolveLocale({ mirror: bad, preferred: ["pt"] })).toBe("pt");
      expect(resolveLocale({ preferred: [bad, "pt"] })).toBe("pt");
      expect(resolveLocale({ user: bad, mirror: bad, preferred: [bad] })).toBe("en");
    }
  });
});
