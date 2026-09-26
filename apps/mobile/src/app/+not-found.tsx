import { m } from "@urban-legends/i18n";
import { EmptyState } from "../components/EmptyState";
import { LinkButton } from "../components/LinkButton";

export default function NotFound() {
  return (
    <EmptyState
      title={m["shell.notFoundTitle"]()}
      body={m["shell.notFoundBody"]()}
      actions={<LinkButton href="/" label={m["shell.goHome"]()} />}
    />
  );
}
