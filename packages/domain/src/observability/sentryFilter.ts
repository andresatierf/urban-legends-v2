import { refusalCode } from "../refusals";
import type { Environment } from "../release";

// The parts of a Sentry `ErrorEvent` the filter reads or writes, restated structurally so this package
// needs no Sentry SDK; both `@sentry/react` and `@sentry/react-native` events satisfy it.
type SentryEvent = {
  exception?: { values?: { value?: string }[] };
  breadcrumbs?: { category?: string }[];
  tags?: Record<string, unknown>;
  fingerprint?: string[];
};

type FilterContext = {
  environment: Environment;
  // PostHog's session id at the time of the error; empty or absent when PostHog is not running.
  sessionId?: string | undefined;
};

// How the Convex client words a failed call (`createHybridErrorStacktrace` in convex/browser):
// `[CONVEX M(entries:create)] [Request ID: 1f2e…] Server Error`, M, Q, A or ? for the function's type.
const CONVEX_CALL = /^\[CONVEX [QMA?]\(([^)]+)\)\]/;
const REQUEST_ID = /\[Request ID: ([^\]]+)\] ?/;

function serverErrorOf(message = ""): { path: string; requestId?: string | undefined } | undefined {
  const path = CONVEX_CALL.exec(message)?.[1];
  return path === undefined ? undefined : { path, requestId: REQUEST_ID.exec(message)?.[1] };
}

// One Sentry issue per Convex function: the request id moves from the message, where it would make
// every event unique, to a tag.
function groupServerError<E extends SentryEvent>(event: E): E {
  const values = event.exception?.values ?? [];
  // Sentry lists causes first and the thrown error last.
  const serverError = values.flatMap(({ value }) => serverErrorOf(value) ?? []).at(-1);
  if (serverError === undefined) return event;

  const { path, requestId } = serverError;
  return {
    ...event,
    exception: {
      ...event.exception,
      values: values.map((exception) =>
        serverErrorOf(exception.value) === undefined
          ? exception
          : { ...exception, value: exception.value?.replace(REQUEST_ID, "") },
      ),
    },
    tags: {
      ...event.tags,
      convex_function: path,
      ...(requestId !== undefined && { request_id: requestId }),
    },
    fingerprint: ["convex", path],
  };
}

/**
 * Both apps' Sentry `beforeSend`: the event to send, or null to send nothing. Drops the refusals the
 * apps expect (a `ConvexError` with a known code), keeps every other error, groups Convex server errors
 * per function, links the PostHog session and leaves console output out of `prod` events.
 */
export function filterSentryEvent<E extends SentryEvent>(
  event: E,
  hint: { originalException?: unknown },
  { environment, sessionId }: FilterContext,
): E | null {
  if (refusalCode(hint.originalException) !== undefined) return null;

  const filtered = groupServerError(event);
  return {
    ...filtered,
    ...(sessionId && { tags: { ...filtered.tags, posthog_session_id: sessionId } }),
    ...(environment === "prod" &&
      filtered.breadcrumbs && {
        breadcrumbs: filtered.breadcrumbs.filter(({ category }) => category !== "console"),
      }),
  };
}
