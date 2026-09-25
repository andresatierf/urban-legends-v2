import { SignIn } from "@clerk/react";
import { createFileRoute } from "@tanstack/react-router";
import { redirectSearch, withRedirect } from "~/lib/redirect";

export const Route = createFileRoute("/sign-in")({
  validateSearch: redirectSearch,
  component: SignInPage,
});

// Hash routing keeps Clerk's multi-step form under this one route.
function SignInPage() {
  const { redirect } = Route.useSearch();
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <SignIn routing="hash" forceRedirectUrl={redirect ?? "/home"} signUpUrl={withRedirect("/sign-up", redirect)} />
    </main>
  );
}
