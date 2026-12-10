import { m } from "@urban-legends/i18n";
import { EmptyState } from "../components/EmptyState";
import { ButtonLink } from "../components/Button";

export default function NotFound() {
  return (
    <EmptyState
      title={m["shell.notFoundTitle"]()}
      body={m["shell.notFoundBody"]()}
      actions={<ButtonLink href="/" label={m["shell.goHome"]()} />}
    />
  );
}
