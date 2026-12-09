import { useRef } from "react";

/**
 * A query result that keeps the last loaded value while new args load. Show
 * more raises a query's `limit`, which makes it undefined until the longer
 * page arrives; the last page stays up meanwhile.
 */
export function useLastLoaded<T>(result: T | undefined): T | undefined {
  const last = useRef<T | undefined>(undefined);
  if (result !== undefined) last.current = result;
  return result ?? last.current;
}
