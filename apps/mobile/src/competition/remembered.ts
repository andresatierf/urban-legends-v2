// The Competition the mobile shell last had selected, kept per device in
// AsyncStorage. Only the chosen id is stored, never the resolved default: the
// shell re-derives its selection from this and the live list on every render.
// Pure, like src/theme/preference.ts, so `bun test` can load it; the provider
// injects the storage.

export const REMEMBERED_COMPETITION_KEY = "selectedCompetition";

/** The remembered Competition id, or null when none is stored or storage fails. */
export async function readRememberedCompetition(storage: {
  getItem(key: string): Promise<string | null>;
}): Promise<string | null> {
  try {
    return await storage.getItem(REMEMBERED_COMPETITION_KEY);
  } catch {
    return null;
  }
}
