import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { StatusBadge } from "~/components/StatusBadge";
import { useCompetitionScope } from "~/lib/competitionScope";
import { formatInstant } from "~/lib/datetime";

export const Route = createFileRoute("/c/$competitionId/")({
  component: Overview,
});

// The scoring-relevant instants render in the Competition's zone, which is named
// beside them (docs/layouts/web.md section 7).
function Overview() {
  const { competition } = useCompetitionScope();
  const at = (ms: number) => formatInstant(ms, competition.timezone);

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
    </div>
  );
}
