import { describe, expect, test } from "bun:test";
import { checkMessages, type Catalogue } from "./checkMessages";

// Hand-built catalogues: a table of rendered strings (or throwing functions) per locale.
function fixture(table: Record<string, Record<string, string | (() => string)>>): Catalogue {
  return {
    keys: Object.fromEntries(
      Object.entries(table).map(([locale, messages]) => [locale, Object.keys(messages)]),
    ),
    render: (locale, key) => {
      const message = table[locale]?.[key];
      if (message === undefined) throw new Error(`fixture has no ${locale}/${key}`);
      return typeof message === "function" ? message() : message;
    },
  };
}

describe("checkMessages", () => {
  test("a matching en/pt pair passes with zero failures", () => {
    const catalogue = fixture({
      en: { "common.appName": "Urban Legends", "team.memberCount": "4 members" },
      pt: { "common.appName": "Urban Legends", "team.memberCount": "4 membros" },
    });
    expect(checkMessages(catalogue)).toEqual([]);
  });

  test("a key missing from one locale is reported once, naming the key and the locale", () => {
    const catalogue = fixture({
      en: { "common.appName": "Urban Legends", "common.save": "Save" },
      pt: { "common.appName": "Urban Legends" },
    });
    expect(checkMessages(catalogue)).toEqual([
      { kind: "missing-key", key: "common.save", locale: "pt" },
    ]);
  });

  test("a rendered string containing a stray } fails", () => {
    const catalogue = fixture({
      en: { "team.memberCount": "4 members" },
      pt: { "team.memberCount": "undefined other }" },
    });
    expect(checkMessages(catalogue)).toEqual([
      expect.objectContaining({ kind: "render", key: "team.memberCount", locale: "pt" }),
    ]);
  });

  test("a rendered string containing the literal undefined fails", () => {
    const catalogue = fixture({
      en: { "push.entryApproved": "Your entry for undefined was approved" },
      pt: { "push.entryApproved": "A tua entrada para Rooftop foi aprovada" },
    });
    const [failure, ...rest] = checkMessages(catalogue);
    expect(rest).toEqual([]);
    expect(failure).toMatchObject({ kind: "render", key: "push.entryApproved", locale: "en" });
    expect(failure?.kind === "render" && failure.reason).toContain("undefined");
  });

  test("a message function that throws is reported as a failure, not thrown", () => {
    const catalogue = fixture({
      en: { "team.memberCount": "4 members" },
      pt: {
        "team.memberCount": () => {
          throw new TypeError(
            "undefined is not a constructor (evaluating 'new Intl.PluralRules(locale, options)')",
          );
        },
      },
    });
    const failures = checkMessages(catalogue);
    expect(failures).toEqual([
      expect.objectContaining({ kind: "render", key: "team.memberCount", locale: "pt" }),
    ]);
    expect(failures[0]?.kind === "render" && failures[0].reason).toContain("Intl.PluralRules");
  });

  test("several simultaneous problems are all reported in one run", () => {
    const catalogue = fixture({
      en: {
        "common.appName": "Urban Legends",
        "common.save": "Save",
        "team.memberCount": "4 members }",
        "push.entryApproved": () => {
          throw new Error("boom");
        },
      },
      pt: {
        "common.appName": "Urban Legends",
        "common.cancel": "Cancelar",
        "team.memberCount": "4 membros",
        "push.entryApproved": "A tua entrada para undefined foi aprovada",
      },
    });
    const failures = checkMessages(catalogue).map(({ kind, key, locale }) => ({
      kind,
      key,
      locale,
    }));
    expect(failures).toHaveLength(5);
    expect(failures).toEqual(
      expect.arrayContaining([
        { kind: "missing-key", key: "common.save", locale: "pt" },
        { kind: "missing-key", key: "common.cancel", locale: "en" },
        { kind: "render", key: "team.memberCount", locale: "en" },
        { kind: "render", key: "push.entryApproved", locale: "en" },
        { kind: "render", key: "push.entryApproved", locale: "pt" },
      ]),
    );
  });
});
