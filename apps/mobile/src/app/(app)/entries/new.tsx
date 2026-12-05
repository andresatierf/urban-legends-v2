import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

// A placeholder until Record Entry lands; the Entries tab already links here.
export default function RecordEntry() {
  return <EmptyState title={m["entries.recordEntry"]()} body={m["entries.recordComingSoon"]()} />;
}
