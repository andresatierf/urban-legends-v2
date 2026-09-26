import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../components/EmptyState";

// A placeholder until Notifications land.
export default function Inbox() {
  return <EmptyState title={m["shell.inbox"]()} body={m["shell.comingSoon"]()} />;
}
