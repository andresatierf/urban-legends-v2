import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { useSession } from "~/lib/session";

export const Route = createFileRoute("/_signedIn/home")({
  component: Home,
});

// A placeholder until the signed-in shell lands.
function Home() {
  const session = useSession();
  if (session.state !== "signedIn") return null;
  return (
    <main className="mx-auto max-w-3xl p-6">
      <p>{m["session.signedInAs"]({ name: session.viewer.user.displayName })}</p>
    </main>
  );
}
