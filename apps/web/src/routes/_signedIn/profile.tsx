import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { Shell } from "~/components/shell/Shell";

export const Route = createFileRoute("/_signedIn/profile")({
  component: Profile,
});

// The heading alone for now: the settings land with the profile's own spec.
function Profile() {
  return (
    <Shell>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["shell.profile"]()}</h1>
      </div>
    </Shell>
  );
}
