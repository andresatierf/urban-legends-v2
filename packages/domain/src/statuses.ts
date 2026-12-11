import { m } from "@urban-legends/i18n";
import type { CompetitionStatus } from "./index";
import type { EntryStatus } from "./entries";

// The tone rule (docs/design/components.md#badge): neutral, nothing to do or finished; info, waiting
// on someone else; warning, needs action from the viewer or owner; success, approved or live;
// danger, rejected. Both apps take a status Badge's tone and words from here and draw it their way.

/** A status Badge's tone. */
export type StatusTone = "neutral" | "info" | "warning" | "success" | "danger";

type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";
type MissionStatus = "draft" | "open" | "closed";

const STATUSES = {
  competition: {
    tones: { draft: "neutral", registration: "info", active: "success", ended: "neutral" },
    label: (status: CompetitionStatus) => m[`competition.status.${status}`](),
  },
  entry: {
    tones: {
      deleted: "neutral",
      pending: "info",
      incomplete: "warning",
      approved: "success",
      rejected: "danger",
    },
    label: (status: EntryStatus) => m[`entry.status.${status}`](),
  },
  claim: {
    tones: { withdrawn: "neutral", pending: "info", approved: "success", rejected: "danger" },
    label: (status: ClaimStatus) => m[`missionClaim.status.${status}`](),
  },
  mission: {
    tones: { draft: "neutral", open: "success", closed: "neutral" },
    label: (status: MissionStatus) => m[`mission.status.${status}`](),
  },
} as const satisfies Record<string, { tones: Record<string, StatusTone>; label: unknown }>;

type Subject = keyof typeof STATUSES;
type StatusOf<S extends Subject> = keyof (typeof STATUSES)[S]["tones"];

/** A status Badge's tone and translated label: `statusBadge("entry", entry.status)`. */
export function statusBadge<S extends Subject>(
  subject: S,
  status: StatusOf<S>,
): { tone: StatusTone; label: string } {
  const { tones, label } = STATUSES[subject] as {
    tones: Record<StatusOf<S>, StatusTone>;
    label: (status: StatusOf<S>) => string;
  };
  return { tone: tones[status], label: label(status) };
}
