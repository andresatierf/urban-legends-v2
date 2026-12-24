import { describe, expect, test } from "bun:test";
import { observedCall, type Telemetry } from "../index";

type Args = { name: string; _client?: object };

// `session` changes under a running app, as PostHog's does.
function setup(send: (args: Args) => Promise<string>) {
  const reports: unknown[][] = [];
  const state = { session: "s1" as string | undefined };
  const telemetry: Telemetry = {
    capture: (...report) => void reports.push(["capture", ...report]),
    captureException: (...report) => {
      reports.push(["captureException", ...report]);
      return "sentry_1";
    },
    sessionId: () => state.session,
    identify: () => {},
    reset: () => {},
  };
  const call = observedCall<Args, string>("teams:create", send, {
    telemetry,
    platform: "ios",
    release: "0123456789ab",
  });
  return { call, reports, state };
}

describe("observedCall", () => {
  test("sends the current session with each call, and none while there is none", async () => {
    const sent: Args[] = [];
    const { call, reports, state } = setup(async (args) => {
      sent.push(args);
      return "team_1";
    });

    expect(await call({ name: "Night Owls" })).toBe("team_1");
    state.session = "s2";
    await call({ name: "Alpha" });
    state.session = "";
    await call({ name: "Beta" });
    state.session = undefined;
    await call({ name: "Gamma" });

    const build = { platform: "ios", release: "0123456789ab" };
    expect(sent).toStrictEqual([
      { name: "Night Owls", _client: { session_id: "s1", ...build } },
      { name: "Alpha", _client: { session_id: "s2", ...build } },
      { name: "Beta", _client: build },
      { name: "Gamma", _client: build },
    ]);
    expect(reports).toEqual([]);
  });

  test("reports a refusal as an event only, and rethrows it", async () => {
    const refusal = { data: { code: "nameTaken" } };
    const { call, reports } = setup(() => Promise.reject(refusal));

    expect(await call({ name: "Alpha" }).catch((error: unknown) => error)).toBe(refusal);
    expect(reports).toStrictEqual([
      [
        "capture",
        "function_failed",
        {
          function: "teams:create",
          session_id: "s1",
          outcome: "refused",
          refusal_code: "nameTaken",
          refusal_kind: "domain",
        },
      ],
    ]);
  });

  test("reports any other failure to Sentry, links the event to it, and rethrows it", async () => {
    const failure = new TypeError("[CONVEX M(teams:create)] Server Error");
    const { call, reports } = setup(() => Promise.reject(failure));

    expect(await call({ name: "Alpha" }).catch((error: unknown) => error)).toBe(failure);
    expect(reports).toStrictEqual([
      ["captureException", failure, { tags: { convex_function: "teams:create" } }],
      [
        "capture",
        "function_failed",
        {
          function: "teams:create",
          session_id: "s1",
          sentry_event_id: "sentry_1",
          outcome: "error",
          error_type: "TypeError",
        },
      ],
    ]);
  });

  test("a refusal code the app does not know is an error", async () => {
    const { call, reports } = setup(() => Promise.reject({ data: { code: "fromTheFuture" } }));

    await call({ name: "Alpha" }).catch(() => {});
    expect(reports.map(([method]) => method)).toEqual(["captureException", "capture"]);
  });

  describe("when telemetry itself throws", () => {
    const broken = () => {
      throw new Error("telemetry is down");
    };
    const observe = (send: (args: Args) => Promise<string>, telemetry: Partial<Telemetry>) =>
      observedCall<Args, string>("teams:create", send, {
        telemetry: {
          capture: broken,
          captureException: broken,
          sessionId: broken,
          identify: broken,
          reset: broken,
          ...telemetry,
        },
        platform: "web",
        release: "local",
      });

    test("the call still goes out, without a session", async () => {
      const call = observe(async (args) => JSON.stringify(args), {});
      expect(JSON.parse(await call({ name: "Alpha" }))).toEqual({
        name: "Alpha",
        _client: { platform: "web", release: "local" },
      });
    });

    test("a failed call still rejects with its own error", async () => {
      for (const failure of [new Error("Server Error"), { data: { code: "nameTaken" } }]) {
        const call = observe(() => Promise.reject(failure), {});
        expect(await call({ name: "Alpha" }).catch((error: unknown) => error)).toBe(failure);
      }
    });

    test("PostHog still hears of a failure Sentry could not take", async () => {
      const events: unknown[] = [];
      const call = observe(() => Promise.reject(new Error("Server Error")), {
        capture: (_name, properties) => void events.push(properties),
      });
      await call({ name: "Alpha" }).catch(() => {});
      expect(events).toStrictEqual([
        { function: "teams:create", outcome: "error", error_type: "Error" },
      ]);
    });
  });
});
