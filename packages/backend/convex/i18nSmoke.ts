import { query } from "./_generated/server";
import { v } from "convex/values";
import { m } from "@urban-legends/i18n";

// Spike #55: does Convex's default runtime have Intl, and does a compiled
// Paraglide message function bundle and run inside it?
export const probe = query({
  args: { locale: v.union(v.literal("en"), v.literal("pt")) },
  returns: v.object({
    hasPluralRules: v.boolean(),
    hasDateTimeFormat: v.boolean(),
    hasNumberFormat: v.boolean(),
    appName: v.string(),
    push: v.string(),
    memberOne: v.string(),
    memberMany: v.string(),
    formattedDate: v.string(),
  }),
  handler: async (_ctx, { locale }) => {
    const hasPluralRules = typeof (Intl as { PluralRules?: unknown })?.PluralRules === "function";
    const hasDateTimeFormat = typeof (Intl as { DateTimeFormat?: unknown })?.DateTimeFormat === "function";
    const hasNumberFormat = typeof (Intl as { NumberFormat?: unknown })?.NumberFormat === "function";

    let formattedDate = "";
    try {
      formattedDate = new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
        new Date("2026-09-21T12:00:00Z"),
      );
    } catch (e) {
      formattedDate = `THREW: ${String(e)}`;
    }

    const safe = (f: () => string) => {
      try {
        return f();
      } catch (e) {
        return `THREW: ${String(e)}`;
      }
    };

    return {
      hasPluralRules,
      hasDateTimeFormat,
      hasNumberFormat,
      appName: safe(() => m.appName({}, { locale })),
      push: safe(() => m.pushEntryApproved({ mission: "Rooftop" }, { locale })),
      memberOne: safe(() => m.teamMemberCount({ count: 1 }, { locale })),
      memberMany: safe(() => m.teamMemberCount({ count: 4 }, { locale })),
      formattedDate,
    };
  },
});
