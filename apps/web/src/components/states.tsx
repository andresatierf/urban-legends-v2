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

// Below the page's h1, never in place of it (docs/design/components.md#spinner--loading-both).
export function LoadingView() {
  return <Loading className="justify-center" />;
}

/**
 * docs/design/components.md#patterns: an empty list. The spec's form is one
 * `sentence` and at most one action, under the list's h1 or filters; the older
 * `title` and `body` form is centred and goes as its screens are rebuilt.
 */
export function EmptyState(
  props: { action?: ReactNode } & ({ sentence: string } | { title: string; body: string }),
) {
  if ("sentence" in props) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-body text-muted-foreground">{props.sentence}</p>
        {props.action}
      </div>
    );
  }
  return (
    <Centred>
      <h2 className="text-title font-semibold">{props.title}</h2>
      <p className="text-muted-foreground">{props.body}</p>
      {props.action}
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
