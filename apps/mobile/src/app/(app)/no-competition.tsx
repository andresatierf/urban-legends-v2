import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../components/EmptyState";
import { LinkButton } from "../../components/LinkButton";

// What (app) shows while no Competition is open to the User: every visible one
// has ended, is a draft, or there are none.
export default function NoCompetition() {
  return (
    <EmptyState
      title={m["competition.noneOpenTitle"]()}
      body={m["competition.noneOpenBody"]()}
      actions={
        <>
          <LinkButton href="/switch-competition" label={m["shell.switchCompetition"]()} />
          <LinkButton href="/profile" label={m["shell.profile"]()} />
        </>
      }
    />
  );
}
