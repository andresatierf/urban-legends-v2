import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

export default function MyTeam() {
  return <EmptyState title={m["shell.tabMyTeam"]()} body={m["shell.comingSoon"]()} />;
}
