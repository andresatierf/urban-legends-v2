import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

export default function Teams() {
  return <EmptyState title={m["shell.tabTeams"]()} body={m["shell.comingSoon"]()} />;
}
