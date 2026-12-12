import { useState } from "react";

/**
 * A paged read whose "Show more" raises its `limit`: a raised limit makes
 * `useQuery` undefined until the longer page loads, so the last page stays up
 * meanwhile. A new `key` (another filter, Team or Competition) never shows the
 * old rows: it is undefined until its own page arrives.
 */
export function useHeldPage<Page>(page: Page | undefined, key: string): Page | undefined {
  // The last page, kept in state: React re-renders at once when it changes here.
  const [held, setHeld] = useState<{ key: string; page: Page } | undefined>(undefined);
  if (page !== undefined && (held?.page !== page || held.key !== key)) setHeld({ key, page });
  return page ?? (held?.key === key ? held.page : undefined);
}
