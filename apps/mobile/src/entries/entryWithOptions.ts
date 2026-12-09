import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { useQuery } from "convex/react";

/** The Entry a route names, then its Competition's form options once the Entry has loaded. */
export function useEntryWithOptions(entryId: string) {
  const entry = useQuery(api.entries.get, { entryId: entryId as Id<"entries"> });
  const options = useQuery(
    api.entries.formOptions,
    entry === undefined ? "skip" : { competitionId: entry.competitionId },
  );
  return { entry, options };
}
