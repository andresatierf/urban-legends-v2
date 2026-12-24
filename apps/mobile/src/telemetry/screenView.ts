import { type ClientEvents, routeView } from "@urban-legends/domain";

/**
 * The `$screen` properties for a route's segments, as `useSegments` returns them: the template without
 * its groups, and the ids of the dynamic segments in it. Query parameters are never read.
 */
export function screenView(
  segments: readonly string[],
  params: Record<string, string | string[] | undefined>,
): ClientEvents["$screen"] {
  const path = segments.filter((segment) => !/^\(.*\)$/.test(segment));
  const own = Object.entries(params).filter(([param]) => path.includes(`[${param}]`));
  return routeView(`/${path.join("/")}`, Object.fromEntries(own));
}
