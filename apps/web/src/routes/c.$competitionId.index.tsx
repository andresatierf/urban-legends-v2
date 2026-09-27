import { createFileRoute, Link } from "@tanstack/react-router";
import { can, nextLifecycleStep } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { StatusBadge } from "~/components/StatusBadge";
import { buttonVariants } from "~/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";

export const Route = createFileRoute("/c/$competitionId/")({
  component: Overview,
});

// The scoring-relevant instants render in the Competition's zone, which is named
// beside them (docs/layouts/web.md section 7). Its managers and Admin get the
// next lifecycle step until it has ended.
function Overview() {
  const { competition, grants } = useCompetitionScope();
  const at = (ms: number) => formatInstant(ms, competition.timezone);
  const next = can(grants, "manageCompetition") ? nextLifecycleStep(competition.status) : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{competition.name}</h1>
          <StatusBadge status={competition.status} />
        </div>
        <p className="text-muted-foreground">{competition.description}</p>
      </header>
      <dl className="flex flex-col gap-1 text-sm">
        <dd>
          {m["overview.registrationDates"]({
            from: at(competition.registrationOpensAt),
            to: at(competition.registrationClosesAt),
          })}
        </dd>
        <dd>{m["overview.playDates"]({ from: at(competition.startsAt), to: at(competition.endsAt) })}</dd>
        <dd className="text-muted-foreground">{m["overview.timezone"]({ zone: competition.timezone })}</dd>
      </dl>
      {next !== null && next !== "draft" && (
        <Card>
          <CardHeader>
            <CardTitle>{m["overview.nextStep"]()}</CardTitle>
            <CardDescription>{m[`overview.nextStepBody.${next}`]()}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              to="/c/$competitionId/manage"
              params={{ competitionId: competition._id }}
              className={buttonVariants({ variant: "outline" })}
            >
              {m["overview.nextStepLink"]()}
            </Link>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
