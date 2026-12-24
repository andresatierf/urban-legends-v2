// What PostHog needs of its own `$` properties to place an event in a session and on a person.
const KEPT = [
  "$session_id",
  "$is_identified",
  "$process_person_profile",
  "$lib",
  "$lib_version",
] as const;

/**
 * What either app may send of an event's `properties`: ours, `KEPT`, and the `$` properties its SDK also
 * needs, `alsoKept`. The rest is PostHog's own description of the page (URLs, referrer, title) or of the
 * browser or device, which it would also copy onto the person's profile.
 */
export function sentToPostHog<Value>(
  properties: Readonly<Record<string, Value>>,
  alsoKept: readonly `$${string}`[],
): Record<string, Value> {
  const kept = new Set<string>([...KEPT, ...alsoKept]);
  return Object.fromEntries(
    Object.entries(properties).filter(
      ([name]) => name !== "title" && (!name.startsWith("$") || kept.has(name)),
    ),
  );
}
