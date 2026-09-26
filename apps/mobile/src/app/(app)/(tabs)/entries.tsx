import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

export default function Entries() {
  return <EmptyState title={m["shell.tabEntries"]()} body={m["shell.comingSoon"]()} />;
}
