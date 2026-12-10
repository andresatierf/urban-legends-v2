/**
 * A read of the screen's subject through `useQueries`, which hands a refusal back
 * instead of throwing it. While the viewer's own Delete is `leaving` the screen,
 * its notFound is held as still loading; any other refusal is thrown on to the
 * (app) ErrorBoundary, as useQuery would.
 */
export function unlessLeaving<Row>(
  result: Row | Error | undefined,
  leaving: boolean,
): Row | undefined {
  if (!(result instanceof Error)) return result;
  if (leaving) return undefined;
  throw result;
}
