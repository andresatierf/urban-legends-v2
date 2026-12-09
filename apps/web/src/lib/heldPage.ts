import { useRef } from "react";

/**
 * A paged read whose "Show more" raises its `limit`: a raised limit makes
 * `useQuery` undefined until the longer page loads, so the last page stays up
 * meanwhile. A new `key` (another filter, Team or Competition) never shows the
 * old rows: it is undefined until its own page arrives.
 */
export function useHeldPage<Page>(page: Page | undefined, key: string): Page | undefined {
  const last = useRef<{ key: string; page: Page } | undefined>(undefined);
  if (page !== undefined) last.current = { key, page };
  return page ?? (last.current?.key === key ? last.current.page : undefined);
}
