import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

export default function Standings() {
  return <EmptyState title={m["shell.tabStandings"]()} body={m["shell.comingSoon"]()} />;
}
