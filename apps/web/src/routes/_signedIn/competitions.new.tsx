import { createFileRoute } from "@tanstack/react-router";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Shell } from "~/components/shell/Shell";
import { Forbidden, SectionPlaceholder } from "~/components/states";
import { useSession } from "~/lib/session";

export const Route = createFileRoute("/_signedIn/competitions/new")({
  component: NewCompetition,
});

// Outside any Competition, so the viewer's grants hold their System roles only.
function NewCompetition() {
  const session = useSession();
  const allowed = session.state === "signedIn" && can(session.viewer.grants, "createCompetition");
  return <Shell>{allowed ? <SectionPlaceholder title={m["page.newCompetition"]()} /> : <Forbidden />}</Shell>;
}
