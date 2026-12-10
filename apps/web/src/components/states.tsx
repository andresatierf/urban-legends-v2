import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { Loading } from "~/components/ui/spinner";
import { TextLink } from "~/components/ui/text-link";
import { refusalMessage } from "~/lib/refusal";

// The shared states a page's main column shows in place of its content.

const heading = "text-heading font-semibold tracking-tight";

function Centred({ children, role }: { children: ReactNode; role?: "status" | "alert" }) {
  return (
    <div
      role={role}
      className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center"
    >
      {children}
    </div>
  );
}

// The button under a list whose query limit grows a page at a time.
export function ShowMore({ onClick }: { onClick: () => void }) {
  return (
    <div>
      <Button variant="outline" onClick={onClick}>
        {m["entry.showMore"]()}
      </Button>
    </div>
  );
}

// Below the page's h1, never in place of it (docs/design/components.md#spinner--loading-both).
export function LoadingView() {
  return <Loading className="justify-center" />;
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <Centred>
      <h2 className="text-title font-semibold">{title}</h2>
      <p className="text-muted-foreground">{body}</p>
      {action}
    </Centred>
  );
}

// Unknown Competitions and drafts the User may not see land here alike, so a
// draft never leaks (docs/layouts/web.md section 3).
export function NotFound() {
  return (
    <Centred>
      <h1 className={heading}>{m["page.notFoundTitle"]()}</h1>
      <p className="text-muted-foreground">{m["page.notFoundBody"]()}</p>
      <TextLink to="/" search={{ all: true }}>
        {m["shell.allCompetitions"]()}
      </TextLink>
    </Centred>
  );
}

export function Forbidden() {
  return (
    <Centred>
      <h1 className={heading}>{m["page.forbiddenTitle"]()}</h1>
      <p className="text-muted-foreground">{m["page.forbiddenBody"]()}</p>
    </Centred>
  );
}

// Retry resets the boundary, then re-runs the matched routes' loaders.
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Centred role="alert">
      <p>{refusalMessage(error)}</p>
      <Button
        variant="outline"
        onClick={() => {
          reset();
          void router.invalidate();
        }}
      >
        {m["common.retry"]()}
      </Button>
    </Centred>
  );
}
