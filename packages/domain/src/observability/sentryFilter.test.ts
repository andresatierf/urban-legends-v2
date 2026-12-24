import { describe, expect, test } from "bun:test";
import { filterSentryEvent } from "../index";

const prod = { environment: "prod" } as const;

// A failure as the Convex client throws it: the call, the request id and, in production, a redacted
// message; a ConvexError also carries `data`.
const SERVER_ERROR =
  "[CONVEX M(entries:create)] [Request ID: 1f2e3d4c5b6a7980] Server Error\n  Called by client";

type SentryEvent = {
  exception: { values: { type?: string; value: string }[] };
  tags?: Record<string, string>;
  fingerprint?: string[];
  breadcrumbs?: { category: string; message: string }[];
};

const thrown = (value: string, type = "Error"): SentryEvent => ({
  exception: { values: [{ type, value }] },
});
const convexError = (data: unknown) => ({
  originalException: Object.assign(new Error(SERVER_ERROR), { name: "ConvexError", data }),
});

describe("filterSentryEvent", () => {
  test("drops a ConvexError with a known refusal code", () => {
    const event = thrown(SERVER_ERROR, "ConvexError");
    expect(filterSentryEvent(event, convexError({ code: "capReached" }), prod)).toBeNull();
    expect(filterSentryEvent(event, convexError({ code: "forbidden" }), prod)).toBeNull();
  });

  test("keeps a ConvexError with an unknown code, tagged as a server error", () => {
    const event = thrown(SERVER_ERROR, "ConvexError");
    const kept = filterSentryEvent(event, convexError({ code: "brandNewCode" }), prod);
    expect(kept).toMatchObject({ tags: { convex_function: "entries:create" } });
  });

  test("tags a Convex server error, groups it by function and strips its request id", () => {
    expect(filterSentryEvent(thrown(SERVER_ERROR), {}, prod)).toEqual({
      exception: {
        values: [
          {
            type: "Error",
            value: "[CONVEX M(entries:create)] Server Error\n  Called by client",
          },
        ],
      },
      tags: { convex_function: "entries:create", request_id: "1f2e3d4c5b6a7980" },
      fingerprint: ["convex", "entries:create"],
    });
  });

  test("reads queries and actions too, and the error text a dev deployment adds", () => {
    const query = thrown(
      "[CONVEX Q(teams/roster:list)] [Request ID: aa] Server Error\nUncaught Error: boom\n  Called by client",
    );
    expect(filterSentryEvent(query, {}, { environment: "dev" })).toMatchObject({
      exception: {
        values: [
          {
            value:
              "[CONVEX Q(teams/roster:list)] Server Error\nUncaught Error: boom\n  Called by client",
          },
        ],
      },
      fingerprint: ["convex", "teams/roster:list"],
    });

    const action = thrown("[CONVEX A(evidence:registerUpload)] [Request ID: bb] Server Error");
    expect(filterSentryEvent(action, {}, prod)).toMatchObject({
      tags: { convex_function: "evidence:registerUpload", request_id: "bb" },
    });
  });

  test("finds the server error behind the error that wraps it", () => {
    const event = {
      exception: { values: [{ value: SERVER_ERROR }, { value: "Could not save" }] },
    };
    expect(filterSentryEvent(event, {}, prod)).toMatchObject({
      exception: {
        values: [
          { value: "[CONVEX M(entries:create)] Server Error\n  Called by client" },
          { value: "Could not save" },
        ],
      },
      fingerprint: ["convex", "entries:create"],
    });
  });

  test("leaves request_id off when the message has none", () => {
    const event = thrown("[CONVEX M(entries:create)] Server Error");
    expect(filterSentryEvent(event, {}, prod)?.tags).toEqual({ convex_function: "entries:create" });
  });

  test("passes any other error through as it was", () => {
    const event = { ...thrown("x is not a function", "TypeError"), tags: { platform: "web" } };
    expect(filterSentryEvent(event, { originalException: new TypeError() }, prod)).toEqual(event);
  });

  test("tags the PostHog session when there is one, beside the tags already set", () => {
    const event: SentryEvent = { ...thrown("boom"), tags: { platform: "ios" } };
    expect(filterSentryEvent(event, {}, { ...prod, sessionId: "0190-abc" })?.tags).toEqual({
      platform: "ios",
      posthog_session_id: "0190-abc",
    });
    // What posthog-react-native answers before it is ready.
    expect(filterSentryEvent(event, {}, { ...prod, sessionId: "" })?.tags).toEqual({
      platform: "ios",
    });
  });

  test("drops console breadcrumbs in prod only", () => {
    const navigation = { category: "navigation", message: "/c/1" };
    const event = {
      ...thrown("boom"),
      breadcrumbs: [{ category: "console", message: "hi" }, navigation],
    };
    expect(filterSentryEvent(event, {}, prod)?.breadcrumbs).toEqual([navigation]);
    expect(filterSentryEvent(event, {}, { environment: "dev" })?.breadcrumbs).toHaveLength(2);
  });
});
