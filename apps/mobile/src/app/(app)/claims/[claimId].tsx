import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

// A placeholder until the MissionClaim screen lands; notifications already link here.
export default function MissionClaim() {
  return <EmptyState title={m["shell.missionClaim"]()} body={m["shell.comingSoon"]()} />;
}
