import type { CompetitionStatus } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Badge } from "~/components/ui/badge";

const VARIANT = {
  draft: "outline",
  registration: "secondary",
  active: "default",
  ended: "outline",
} as const satisfies Record<CompetitionStatus, string>;

/** A Competition's lifecycle status, translated. */
export function StatusBadge({ status }: { status: CompetitionStatus }) {
  return <Badge variant={VARIANT[status]}>{m[`status.${status}`]()}</Badge>;
}
