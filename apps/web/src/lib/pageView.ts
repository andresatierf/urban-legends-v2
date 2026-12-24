import type { AnyRouter } from "@tanstack/react-router";
import { type ClientEvents, routeView } from "@urban-legends/domain";

const pageOf = (router: AnyRouter) => router.state.matches.at(-1);
const paramsOf = (router: AnyRouter): Record<string, string | undefined> =>
  pageOf(router)?.params ?? {};

/** The Competition on screen, if any. */
export const competitionIdOf = (router: AnyRouter) => paramsOf(router)["competitionId"];

/** The page's route template and the ids in its path: never the URL, which can hold anything. */
export function pageView(router: AnyRouter): ClientEvents["$pageview"] {
  return routeView(templateOf(router), paramsOf(router));
}

function templateOf(router: AnyRouter): string {
  const page = pageOf(router);
  // Ending on a layout, whose pages are its children, means the rest of the path matched none.
  if (page === undefined || router.routesById[page.routeId]?.children) return "*";
  // An index route's path ends in a slash.
  return page.fullPath.replace(/(?<=.)\/$/, "");
}
