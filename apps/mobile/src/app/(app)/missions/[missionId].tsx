import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../../components/EmptyState";

// A placeholder until the Mission screen lands; notifications already link here.
export default function Mission() {
  return <EmptyState title={m["shell.mission"]()} body={m["shell.comingSoon"]()} />;
}
