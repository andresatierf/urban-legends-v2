import type { CompetitionStatus } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { BadgeTone } from "../components/Badge";

/** Each Competition status's translated label. */
export const STATUS_LABEL: Record<CompetitionStatus, () => string> = {
  draft: m["competition.statusDraft"],
  registration: m["competition.statusRegistration"],
  active: m["competition.statusActive"],
  ended: m["competition.statusEnded"],
};

/** Each Competition status's Badge tone (docs/design/components.md#badge). */
export const STATUS_TONE: Record<CompetitionStatus, BadgeTone> = {
  draft: "neutral",
  registration: "info",
  active: "success",
  ended: "neutral",
};
