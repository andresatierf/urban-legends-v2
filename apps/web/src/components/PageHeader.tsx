import { m } from "@urban-legends/i18n";
import { type ReactNode, useContext, useEffect } from "react";
import { CompetitionScopeContext } from "~/lib/competitionScope";

/**
 * docs/design/components.md#patterns: one per page. The `h1` takes route-change
 * focus (`tabIndex=-1`) and renders before the page's data loads; beside it an
 * optional status Badge, under it a meta line, and at most one `default`
 * action. It titles the document "{Page} · {Competition} · Urban Legends".
 */
export function PageHeader({
  title,
  badge,
  meta,
  action,
}: {
  title: string;
  badge?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  const competition = useContext(CompetitionScopeContext)?.competition.name;
  useEffect(() => {
    // A Competition's own page (the Overview) is titled by it alone.
    document.title =
      competition === undefined || competition === title
        ? m["page.titleNoCompetition"]({ page: title })
        : m["page.title"]({ page: title, competition });
  }, [title, competition]);

  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 tabIndex={-1} className="text-heading font-semibold text-balance">
            {title}
          </h1>
          {badge}
        </div>
        {meta !== undefined && <div className="text-body text-muted-foreground">{meta}</div>}
      </div>
      {action}
    </header>
  );
}
