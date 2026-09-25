import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type ReactNode, useEffect, useRef } from "react";
import { useSession, useSessionAuth } from "~/lib/session";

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

function FullPageStatus({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="flex min-h-svh items-center justify-center p-6 text-muted-foreground">
      {children}
    </div>
  );
}

// Once, not `<Navigate>`: that navigates again on every render, and each new
// location would nest itself into the next `redirect`.
function RedirectToSignIn() {
  const navigate = useNavigate();
  const href = useLocation({ select: (location) => location.href });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void navigate({ to: "/sign-in", search: { redirect: href }, replace: true });
  }, [navigate, href]);

  return <FullPageStatus>{m["common.loading"]()}</FullPageStatus>;
}

// Signed in to Clerk with no User row yet: create it rather than wait for the
// webhook. The ref keeps StrictMode's second effect run from calling twice.
function Provisioning() {
  const ensureCurrent = useMutation(api.users.ensureCurrent);
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    ensureCurrent().catch((error: unknown) => console.error("ensureCurrent failed", error));
  }, [ensureCurrent]);

  return <FullPageStatus>{m["session.settingUp"]()}</FullPageStatus>;
}

// The User was deleted while still signed in to Clerk. Navigate first: once
// signed out, this gate would send them to sign-in instead. `redirectUrl` keeps
// Clerk's `afterSignOutUrl` from moving them on to `/`.
function SignOutDeleted() {
  const navigate = useNavigate();
  const { signOut } = useSessionAuth();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      await navigate({ to: "/account-deleted", replace: true });
      await signOut({ redirectUrl: "/account-deleted" });
    })();
  }, [navigate, signOut]);

  return <FullPageStatus>{m["common.loading"]()}</FullPageStatus>;
}
