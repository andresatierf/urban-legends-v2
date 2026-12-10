import { SignIn } from "@clerk/react";
import { createFileRoute } from "@tanstack/react-router";
import { LanguageToggle } from "~/components/LanguageToggle";
import { redirectSearch, withRedirect } from "~/lib/redirect";

export const Route = createFileRoute("/sign-in")({
  validateSearch: redirectSearch,
  component: SignInPage,
});

// Hash routing keeps Clerk's multi-step form under this one route.
function SignInPage() {
  const { redirect } = Route.useSearch();
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
      <LanguageToggle />
      <SignIn
        routing="hash"
        forceRedirectUrl={redirect ?? "/"}
        signUpUrl={withRedirect("/sign-up", redirect)}
      />
    </main>
  );
}
