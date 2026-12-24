// Which build is running and which environment it serves. Web, mobile and the backend all resolve
// these here, so one deploy's Sentry issues, PostHog events and wide events match on `release`.

/** Which deployment a signal comes from. */
export type Environment = "dev" | "prod";

export type BuildInfo = { release: string; environment: Environment };

// The production Convex deployment's name (`tall-tiger-123`), null until it is created. A deployment
// URL does not say whether it is production, so this is what makes a build `prod`. `bun run deploy`
// in packages/backend refuses a production deploy key for any other name.
export const PRODUCTION_DEPLOYMENT: string | null = null;

const COMMIT_SHA = /^[0-9a-f]{12,40}$/;

// `https://<name>.convex.cloud`, or `https://<name>.<region>.convex.cloud` outside the US.
const deploymentName = (convexUrl: string) => /^https:\/\/([^./:]+)\./.exec(convexUrl)?.[1];

// `sha` is the commit CI built. Builds made anywhere else have none and report `local`.
export function buildInfo(
  { sha = "", convexUrl = "" }: { sha?: string | undefined; convexUrl?: string | undefined },
  production = PRODUCTION_DEPLOYMENT,
): BuildInfo {
  return {
    release: COMMIT_SHA.test(sha) ? sha.slice(0, 12) : "local",
    environment: production !== null && deploymentName(convexUrl) === production ? "prod" : "dev",
  };
}
