import type { CompetitionRole, Membership, SystemRole } from "../authority";
import type { Configuration } from "../configuration";
import type { EvidenceContentType } from "../entries";
import type { NotificationKind } from "../notifications";
import type { RefusalCode, RefusalKind } from "../refusals";

// The event catalogue: every PostHog event the backend and both apps send, by name, with its
// properties. Names are `object_verb`, snake_case and past tense, on CONTEXT.md nouns (`$pageview` and
// `$screen` are PostHog's own). Properties are ids, enums, numbers and instants only: never a name,
// an email or anything a User typed.

/** Which deployment a signal comes from. */
export type Environment = "dev" | "prod";

export type ClientPlatform = "web" | "ios" | "android";

/** What every product event and `function_failed` carry besides their own properties. */
export type EventContext = {
  environment: Environment;
  platform: ClientPlatform | "backend";
  release: string;
  // Where one applies.
  competition_id?: string;
};

type ReviewMode = Configuration["review"]["entries"];
type JoinRequestKind = { kind: "request" | "invite" };
type JoinRequestResolved = JoinRequestKind & { open_ms: number };

// A review acts on what it finds: an approval on a pending or rejected row, a rejection on a pending or
// approved one (which reverses its Awards).
type Approved = { review_mode: ReviewMode; from: "pending" | "rejected"; wait_ms: number };
type Rejected = { review_mode: ReviewMode; from: "pending" | "approved"; wait_ms: number };

type EntryRef = { entry_id: string };
type MissionClaimRef = { mission_claim_id: string };
type MissionClaimOpened = MissionClaimRef & {
  mission_id: string;
  linked_entry_count: number;
  evidence_count: number;
};

type NoProperties = Record<never, never>;

/** Domain transitions, each sent by the mutation that makes it and never sampled. */
export type BackendEvents = {
  team_created: { team_id: string; join_policy: "open" | "closed" };
  join_request_created: JoinRequestKind;
  join_request_accepted: JoinRequestResolved;
  join_request_rejected: JoinRequestResolved;
  join_request_cancelled: JoinRequestResolved;
  join_request_expired: JoinRequestResolved;
  team_member_left: {
    team_id: string;
    // The act that ended the stint: a Captain alone on the Team who leaves, or whose account is deleted,
    // takes the Team with them, and that is still `left` or `user_deleted`.
    cause: "left" | "removed" | "team_deleted" | "user_deleted";
  };
  entry_created: EntryRef & {
    team_id: string;
    // The Tier's key, never its label.
    tier: string;
    roster_size: number;
    evidence_count: number;
  };
  participation_fulfilled: EntryRef & { evidence_count: number; since_entry_ms: number };
  entry_became_reviewable: EntryRef & { since_entry_ms: number };
  entry_approved: EntryRef & Approved;
  entry_rejected: EntryRef & Rejected;
  // The Entry was deleted, by its Team or by a cascade. A member taking back their own Participation is not it.
  entry_withdrawn: EntryRef;
  mission_claim_created: MissionClaimOpened;
  mission_claim_recorded: MissionClaimOpened;
  mission_claim_approved: MissionClaimRef & Approved;
  mission_claim_rejected: MissionClaimRef & Rejected;
  mission_claim_withdrawn: MissionClaimRef;
  push_token_registered: NoProperties;
  push_token_removed: NoProperties;
};

// A page or screen view: the route template (never the URL) and the ids taken from it.
type RouteViewed = {
  route: string;
  team_id?: string;
  entry_id?: string;
  mission_id?: string;
  mission_claim_id?: string;
  evidence_id?: string;
};

/** An image's type as it was picked; anything outside this set is `other`. */
export type EvidenceMime = EvidenceContentType | "image/heic" | "image/heif" | "other";

/** Why an upload failed: a Refusal's code, no response, the upload URL's status, or anything else. */
export type UploadErrorKind = RefusalCode | "network" | `http_${number}` | "unexpected";

/** Intent the backend never sees, and calls that failed, which a rolled-back mutation cannot send. */
export type ClientEvents = {
  $pageview: RouteViewed;
  $screen: RouteViewed;
  // Recording an Entry, not editing or fulfilling one.
  entry_form_opened: { team_id: string };
  // Images added to that form in one go.
  evidence_attached: { count: number };
  // Any Evidence upload: an Entry's, a Fulfilment's or a MissionClaim's.
  evidence_upload_failed: {
    stage: "upload_url" | "upload" | "admit";
    error_kind: UploadErrorKind;
    mime: EvidenceMime;
  };
  review_undone: { kind: "entry" | "mission_claim" };
  review_shortcut_used: { action: "approve" | "reject" };
  standings_breakdown_opened: { scope: "team" | "user" };
  // The push's own Competition, which may not be the selected one yet.
  push_opened: { notification_kind: NotificationKind; competition_id?: string };
  function_failed: FunctionFailed;
};

export type FunctionType = "mutation" | "action";

type Refused = { outcome: "refused"; refusal_code: RefusalCode; refusal_kind: RefusalKind };

type FunctionFailed = {
  // The function's path, such as `entries:create`.
  function: string;
  session_id?: string;
  // The same failure's Sentry event, when Sentry got it.
  sentry_event_id?: string;
} & (Refused | { outcome: "error"; error_type: string });

export type CallResult =
  | { outcome: "success" }
  | Refused
  | { outcome: "error"; error_type: string; error_message: string };

export type CallOutcome = CallResult["outcome"];

/** What one backend call's wide event records, before its business fields and the sampling decision. */
export type CallRecord = {
  // ── call ──
  function: string;
  function_type: FunctionType;
  trigger: "client" | "scheduler" | "cron" | "http";
  request_id?: string;
  scheduled_job_id?: string;
  timestamp: number;
  // Actions only.
  duration_ms?: number;
  // ── caller ──
  // The Clerk user id.
  user_id?: string;
  system_roles?: readonly SystemRole[];
  competition_role?: CompetitionRole;
  membership?: Membership;
  // ── scope ──
  competition_id?: string;
  team_id?: string;
  // ── where ──
  deployment: string;
  environment: Environment;
  release: string;
  // ── client, from `_client` ──
  session_id?: string;
  platform?: ClientPlatform;
  client_release?: string;
} & CallResult;

type FunctionCalled = CallRecord & { sample_rate: number };

/**
 * The fields a handler adds to its call's wide event: ids touched, `from`/`to`, rule results and Ledger
 * writes. Flat, snake_case and free-form, reusing the product events' property names.
 */
export type BusinessFields = Record<
  string,
  string | number | boolean | readonly string[] | undefined
>;

/** Every event by name: product events, `function_failed` and the wide event, `function_called`. */
export type EventCatalogue = BackendEvents &
  ClientEvents & { function_called: FunctionCalled & BusinessFields };
