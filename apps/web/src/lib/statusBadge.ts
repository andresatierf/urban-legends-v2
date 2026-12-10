import type { CompetitionStatus, EntryStatus } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { BadgeTone } from "~/components/ui/badge";

// The tone rule (docs/design/components.md#badge): neutral, nothing to do or finished; info, waiting
// on someone else; warning, needs action from the viewer or owner; success, approved or live;
// danger, rejected. An open Mission shows no badge; a draft one (manager pages only) is neutral.

type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";

const STATUSES = {
  competition: {
    tones: { draft: "neutral", registration: "info", active: "success", ended: "neutral" },
    label: (status: CompetitionStatus) => m[`status.${status}`](),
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
    tones: { draft: "neutral", closed: "neutral" },
    label: (status: "draft" | "closed") => m[`mission.status.${status}`](),
  },
} as const satisfies Record<string, { tones: Record<string, BadgeTone>; label: unknown }>;

type Subject = keyof typeof STATUSES;
type StatusOf<S extends Subject> = keyof (typeof STATUSES)[S]["tones"];

/** A status Badge's props, `<Badge {...statusBadge("entry", entry.status)} />`: its tone and translated label. */
export function statusBadge<S extends Subject>(
  subject: S,
  status: StatusOf<S>,
): { tone: BadgeTone; children: string } {
  const { tones, label } = STATUSES[subject] as {
    tones: Record<StatusOf<S>, BadgeTone>;
    label: (status: StatusOf<S>) => string;
  };
  return { tone: tones[status], children: label(status) };
}
