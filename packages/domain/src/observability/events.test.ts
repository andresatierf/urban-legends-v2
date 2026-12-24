import { describe, expect, test } from "bun:test";
import type { EventCatalogue, EventContext } from "../index";

const review = { review_mode: "manual", from: "pending", wait_ms: 1 } as const;
const resolved = { kind: "invite", open_ms: 1 } as const;
const claim = { mission_claim_id: "c1" };
const claimOpened = { ...claim, mission_id: "m1", linked_entry_count: 1, evidence_count: 1 };

// One example of every event in the spec (#355), with the properties it lists. The typecheck holds this
// list and the catalogue to each other: an event, or a required property, that only one of them has
// fails it.
const EXAMPLES: { [Name in keyof EventCatalogue]: EventCatalogue[Name] } = {
  team_created: { team_id: "t1", join_policy: "open" },
  join_request_created: { kind: "request" },
  join_request_accepted: resolved,
  join_request_rejected: resolved,
  join_request_cancelled: resolved,
  join_request_expired: resolved,
  team_member_left: { team_id: "t1", cause: "team_deleted" },
  entry_created: {
    entry_id: "e1",
    team_id: "t1",
    tier: "regular",
    roster_size: 2,
    evidence_count: 1,
  },
  participation_fulfilled: { entry_id: "e1", evidence_count: 1, since_entry_ms: 1 },
  entry_became_reviewable: { entry_id: "e1", since_entry_ms: 1 },
  entry_approved: { entry_id: "e1", ...review },
  entry_rejected: { entry_id: "e1", ...review },
  entry_withdrawn: { entry_id: "e1" },
  mission_claim_created: claimOpened,
  mission_claim_recorded: claimOpened,
  mission_claim_approved: { ...claim, ...review },
  mission_claim_rejected: { ...claim, ...review },
  mission_claim_withdrawn: claim,
  push_token_registered: {},
  push_token_removed: {},
  $pageview: { route: "/c/$competitionId/teams/$teamId", team_id: "t1" },
  $screen: { route: "/entries/[entryId]", entry_id: "e1" },
  entry_form_opened: { team_id: "t1" },
  evidence_attached: { count: 1 },
  evidence_upload_failed: { stage: "upload_url", error_kind: "TypeError", mime: "image/png" },
  review_undone: { kind: "mission_claim" },
  review_shortcut_used: { action: "approve" },
  standings_breakdown_opened: { scope: "team" },
  push_opened: { notification_kind: "entryApproved" },
  function_failed: {
    function: "entries:create",
    outcome: "refused",
    refusal_code: "capReached",
    refusal_kind: "domain",
    session_id: "s1",
    sentry_event_id: "x1",
  },
  function_called: {
    function: "entries:create",
    function_type: "mutation",
    trigger: "client",
    request_id: "r1",
    timestamp: 1,
    outcome: "success",
    user_id: "user_1",
    system_roles: ["organizer"],
    membership: "captain",
    competition_id: "c1",
    deployment: "happy-animal-1",
    environment: "prod",
    release: "0123456789ab",
    sample_rate: 1,
    // A business field, which handlers add freely.
    cap_outcome: "passed",
  },
};

const CONTEXT: Required<EventContext> = {
  environment: "dev",
  platform: "backend",
  release: "local",
  competition_id: "c1",
};

// `$pageview` and `$screen` are PostHog's own names.
const names = Object.keys(EXAMPLES).filter((name) => !name.startsWith("$"));

describe("the event catalogue", () => {
  test.each(names)("%s is a snake_case object and a past-tense verb", (name) => {
    expect(name).toMatch(/^[a-z]+(_[a-z]+)*_([a-z]+ed|left|undone|withdrawn|became_reviewable)$/);
  });

  test.each(names)("%s uses no word CONTEXT.md marks as Avoid", (name) => {
    expect(name).not.toMatch(
      /tournament|contest|activity|submission|submitted|challenge|invitation|participant|leaderboard|photo/,
    );
  });

  test("properties are flat and snake_case", () => {
    for (const properties of [...Object.values(EXAMPLES), CONTEXT]) {
      for (const [key, value] of Object.entries(properties)) {
        expect(key).toMatch(/^[a-z]+(_[a-z]+)*$/);
        expect(Array.isArray(value) || typeof value !== "object").toBe(true);
      }
    }
  });
});
