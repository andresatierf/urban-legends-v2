import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { Shell } from "~/components/shell/Shell";
import { SectionPlaceholder } from "~/components/states";

export const Route = createFileRoute("/_signedIn/inbox")({
  component: () => (
    <Shell>
      <SectionPlaceholder title={m["shell.inbox"]()} />
    </Shell>
  ),
});
