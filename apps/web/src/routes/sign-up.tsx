import { SignUp } from "@clerk/react";
import { createFileRoute } from "@tanstack/react-router";
import { redirectSearch, withRedirect } from "~/lib/redirect";

export const Route = createFileRoute("/sign-up")({
  validateSearch: redirectSearch,
  component: SignUpPage,
});

// Hash routing keeps Clerk's multi-step form under this one route.
function SignUpPage() {
  const { redirect } = Route.useSearch();
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <SignUp
        routing="hash"
        forceRedirectUrl={redirect ?? "/"}
        signInUrl={withRedirect("/sign-in", redirect)}
      />
    </main>
  );
}
