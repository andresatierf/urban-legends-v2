import type { CompetitionStatus } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";

/** Each Competition status's translated label. */
export const STATUS_LABEL: Record<CompetitionStatus, () => string> = {
  draft: m["competition.statusDraft"],
  registration: m["competition.statusRegistration"],
  active: m["competition.statusActive"],
  ended: m["competition.statusEnded"],
};
