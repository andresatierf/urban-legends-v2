import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../../components/EmptyState";

// A placeholder until Fulfil Participation lands; notifications already link here.
export default function FulfilParticipation() {
  return <EmptyState title={m["shell.fulfilParticipation"]()} body={m["shell.comingSoon"]()} />;
}
