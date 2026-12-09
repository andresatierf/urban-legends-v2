// Paging for the list queries: a requested limit clamped to what a query
// serves, and a page read from an ordered index one row past it to learn
// whether more remain.

/** `limit` floored into `1..max`. */
export function clampLimit(limit: number, max: number): number {
  return Math.min(Math.max(Math.floor(limit), 1), max);
}

/**
 * Up to `limit` rows from `rows`, in order, each through `select`, which drops
 * a row by returning `null`. Stops reading one kept row past the limit.
 */
export async function takePage<T, U = T>(
  rows: AsyncIterable<T>,
  limit: number,
  select: (row: T) => U | null | Promise<U | null> = (row) => row as unknown as U,
): Promise<{ page: U[]; hasMore: boolean }> {
  const picked: U[] = [];
  for await (const row of rows) {
    const kept = await select(row);
    if (kept === null) continue;
    picked.push(kept);
    if (picked.length > limit) break;
  }
  return { page: picked.slice(0, limit), hasMore: picked.length > limit };
}
