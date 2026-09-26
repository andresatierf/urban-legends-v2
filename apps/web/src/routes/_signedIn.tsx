import { createFileRoute, Outlet } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { FullPageStatus, Provisioning, RedirectToSignIn, SignOutDeleted } from "~/components/session";
import { useSession } from "~/lib/session";

// Every route under here needs a live User. A component, not `beforeLoad`: the
// session comes from hooks.
export const Route = createFileRoute("/_signedIn")({
  component: SignedInGate,
});

function SignedInGate() {
  const session = useSession();

  switch (session.state) {
    case "loading":
      return <FullPageStatus>{m["common.loading"]()}</FullPageStatus>;
    case "signedOut":
      return <RedirectToSignIn />;
    case "provisioning":
      return <Provisioning />;
    case "deleted":
      return <SignOutDeleted />;
    case "signedIn":
      return <Outlet />;
  }
}
