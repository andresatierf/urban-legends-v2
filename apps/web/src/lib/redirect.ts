/**
 * The `redirect` search param, kept only when it is a path on this site. `//host`
 * and `/\host` are protocol-relative to a browser, so they could send a user who
 * just signed in somewhere else.
 */
export function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/")) return undefined;
  if (value.startsWith("//") || value.startsWith("/\\")) return undefined;
  return value;
}

/**
 * `validateSearch` for a route that takes a `redirect`: keeps it only when safe.
 * `redirect` is always set, even to `undefined`: the router spreads the raw search
 * under the validated one, so leaving it out would keep an unsafe value.
 */
export function redirectSearch(search: Record<string, unknown>): { redirect?: string | undefined } {
  return { redirect: safeRedirect(search["redirect"]) };
}

/** `path` carrying `redirect` along, for the links between sign-in and sign-up. */
export function withRedirect(path: string, redirect: string | undefined): string {
  return redirect === undefined ? path : `${path}?redirect=${encodeURIComponent(redirect)}`;
}
