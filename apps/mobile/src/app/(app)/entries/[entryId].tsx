import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

// A placeholder until the Entry screen lands; notifications already link here.
export default function Entry() {
  return <EmptyState title={m["shell.entry"]()} body={m["shell.comingSoon"]()} />;
}
