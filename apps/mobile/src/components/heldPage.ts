import { useRef } from "react";

type Held<Page> = { key: string | undefined; page: Page };

/**
 * A paged read whose "Show more" raises its `limit` (the test client cannot
 * paginate). Changing the args drops the result to undefined until the longer
 * page arrives, so the last page stays up meanwhile, but never one read for
 * another `key`, such as another Team's.
 */
export function useHeldPage<Page>(result: Page | undefined, key?: string): Page | undefined {
  const held = useRef<Held<Page> | undefined>(undefined);
  if (result !== undefined) held.current = { key, page: result };
  return result ?? heldFor(held.current, key);
}

/** The page held from an earlier read, when it was read for the same `key`. */
export function heldFor<Page>(
  held: Held<Page> | undefined,
  key: string | undefined,
): Page | undefined {
  return held !== undefined && held.key === key ? held.page : undefined;
}
