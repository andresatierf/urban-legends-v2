/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as authority from "../authority.js";
import type * as buildInfo from "../buildInfo.js";
import type * as competitionConfig from "../competitionConfig.js";
import type * as competitionRoles from "../competitionRoles.js";
import type * as competitions from "../competitions.js";
import type * as configVersions from "../configVersions.js";
import type * as crons from "../crons.js";
import type * as devTools from "../devTools.js";
import type * as entries from "../entries.js";
import type * as evidence from "../evidence.js";
import type * as functions from "../functions.js";
import type * as http from "../http.js";
import type * as joinRequests from "../joinRequests.js";
import type * as ledger from "../ledger.js";
import type * as missionClaims from "../missionClaims.js";
import type * as missions from "../missions.js";
import type * as notifications from "../notifications.js";
import type * as paging from "../paging.js";
import type * as posthog from "../posthog.js";
import type * as posthogHost from "../posthogHost.js";
import type * as presets from "../presets.js";
import type * as refusals from "../refusals.js";
import type * as release from "../release.js";
import type * as reviewTransitions from "../reviewTransitions.js";
import type * as sameValue from "../sameValue.js";
import type * as seasonFixtures from "../seasonFixtures.js";
import type * as standings from "../standings.js";
import type * as systemRoles from "../systemRoles.js";
import type * as teamTransitions from "../teamTransitions.js";
import type * as teams from "../teams.js";
import type * as testing from "../testing.js";
import type * as users from "../users.js";
import type * as visibleTeam from "../visibleTeam.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  authority: typeof authority;
  buildInfo: typeof buildInfo;
  competitionConfig: typeof competitionConfig;
  competitionRoles: typeof competitionRoles;
  competitions: typeof competitions;
  configVersions: typeof configVersions;
  crons: typeof crons;
  devTools: typeof devTools;
  entries: typeof entries;
  evidence: typeof evidence;
  functions: typeof functions;
  http: typeof http;
  joinRequests: typeof joinRequests;
  ledger: typeof ledger;
  missionClaims: typeof missionClaims;
  missions: typeof missions;
  notifications: typeof notifications;
  paging: typeof paging;
  posthog: typeof posthog;
  posthogHost: typeof posthogHost;
  presets: typeof presets;
  refusals: typeof refusals;
  release: typeof release;
  reviewTransitions: typeof reviewTransitions;
  sameValue: typeof sameValue;
  seasonFixtures: typeof seasonFixtures;
  standings: typeof standings;
  systemRoles: typeof systemRoles;
  teamTransitions: typeof teamTransitions;
  teams: typeof teams;
  testing: typeof testing;
  users: typeof users;
  visibleTeam: typeof visibleTeam;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  pushNotifications: import("@convex-dev/expo-push-notifications/_generated/component.js").ComponentApi<"pushNotifications">;
  aggregate: import("@convex-dev/aggregate/_generated/component.js").ComponentApi<"aggregate">;
  posthog: import("@posthog/convex/events-only/_generated/component.js").ComponentApi<"posthog">;
};
