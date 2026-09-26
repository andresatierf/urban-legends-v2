import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

export default function Missions() {
  return <EmptyState title={m["shell.tabMissions"]()} body={m["shell.comingSoon"]()} />;
}
