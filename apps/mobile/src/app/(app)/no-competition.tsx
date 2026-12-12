import { m } from "@urban-legends/i18n";
import { EmptyState } from "../../components/EmptyState";
import { ButtonLink } from "../../components/Button";

// What (app) shows while no Competition is open to the User: every visible one
// has ended, is a draft, or there are none.
export default function NoCompetition() {
  return (
    <EmptyState
      title={m["competition.noneOpenTitle"]()}
      body={m["competition.noneOpenBody"]()}
      actions={
        <>
          <ButtonLink href="/switch-competition" label={m["shell.switchCompetition"]()} />
          <ButtonLink href="/profile" label={m["shell.profile"]()} />
        </>
      }
    />
  );
}
