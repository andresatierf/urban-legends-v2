import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import {
  type CompetitionStatus,
  nextLifecycleStep,
  PRESET_KEYS,
  PRESETS,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import {
  CompetitionDetailsFields,
  DATE_FIELDS,
  type DateKey,
  type Details,
  type DetailsIssues,
  detailsIssues,
  detailsInstants,
} from "~/components/CompetitionDetailsFields";
import { Button } from "~/components/ui/button";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";
import { wallTime } from "~/lib/datetime";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/")({
  component: Lifecycle,
});

// The scope is live, so after any step or refusal the badge and the one action
// follow the stored status without more code here. An ended Competition is
// read-only: the server refuses every write to it.
function Lifecycle() {
  const { competition } = useCompetitionScope();
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-heading font-semibold tracking-tight">{m["section.lifecycle"]()}</h1>
      {/* Initialised from the scope once, so switching Competition starts it afresh. */}
      <DetailsForm key={competition._id} competition={competition} />
      <LifecycleStatus competition={competition} />
    </div>
  );
}

const sectionHeading = "text-title font-semibold";

function storedDetails(competition: ScopedCompetition): Details {
  const dates = Object.fromEntries(
    DATE_FIELDS.map(({ key }) => [key, wallTime(competition[key], competition.timezone)]),
  ) as Record<DateKey, string>;
  return { name: competition.name, description: competition.description, dates };
}

// The dates are wall times in the Competition's zone, checked as creation checks
// them. A taken name only the server can know, so it comes back as an alert.
function DetailsForm({ competition }: { competition: ScopedCompetition }) {
  const updateDetails = useMutation(api.competitions.updateDetails);
  const [details, setDetails] = useState(() => storedDetails(competition));
  const [issues, setIssues] = useState<DetailsIssues>({});
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  const { refused, refuse, clear } = useRefusal();
  const headingId = useId();
  const ended = competition.status === "ended";

  // `presetKey` is stored as any string, so an unknown one reads as Blank.
  const presetKey = PRESET_KEYS.find((key) => key === competition.presetKey);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const { name, description } = details;
    const at = detailsInstants(details.dates, competition.timezone);
    const refused = detailsIssues(name, at);
    setIssues(refused);
    if (Object.keys(refused).length > 0) return focusFirstInvalid();

    setPending(true);
    clear();
    updateDetails({ competitionId: competition._id, name, description, ...at })
      .then(() => toast.success(m["lifecycle.detailsSaved"]()), refuse)
      .finally(() => setPending(false));
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      aria-labelledby={headingId}
      className="flex flex-col gap-6"
    >
      <h2 id={headingId} className={sectionHeading}>
        {m["lifecycle.details"]()}
      </h2>
      <div className="flex flex-col gap-2">
        <p className="text-body font-semibold">{m["lifecycle.startingPoint"]()}</p>
        <p className="text-body text-muted-foreground">
          {presetKey === undefined ? m["newCompetition.blank"]() : PRESETS[presetKey].label}
        </p>
      </div>

      <CompetitionDetailsFields
        value={details}
        onChange={setDetails}
        timezone={competition.timezone}
        issues={issues}
        disabled={ended}
      />

      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      {!ended && (
        <div>
          <Button type="submit" pending={pending}>
            {m["lifecycle.saveDetails"]()}
          </Button>
        </div>
      )}
    </form>
  );
}

type Step = Exclude<CompetitionStatus, "draft">;

// The lifecycle never moves back to a draft.
const stepAfter = (status: CompetitionStatus) => nextLifecycleStep(status) as Step | null;

// The status and its one next step, confirmed in a dialog. The dialog keeps the
// status it opened on and sends that as `from`, so a step another manager took
// meanwhile is refused rather than repeated.
function LifecycleStatus({ competition }: { competition: ScopedCompetition }) {
  const [confirming, setConfirming] = useState<CompetitionStatus | null>(null);
  const headingId = useId();
  const next = stepAfter(competition.status);

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className={sectionHeading}>
        {m["lifecycle.status"]()}
      </h2>
      <div className="flex flex-wrap items-center gap-3">
        <Badge {...statusBadge("competition", competition.status)} />
        {next !== null && (
          <Button onClick={() => setConfirming(competition.status)}>
            {m[`lifecycle.action.${next}`]()}
          </Button>
        )}
      </div>
      {next === null && (
        <p className="text-body text-muted-foreground">{m["lifecycle.endedReadOnly"]()}</p>
      )}
      <ConfirmStep
        competitionId={competition._id}
        from={confirming}
        onClose={() => setConfirming(null)}
      />
    </section>
  );
}

function ConfirmStep({
  competitionId,
  from,
  onClose,
}: {
  competitionId: Id<"competitions">;
  from: CompetitionStatus | null;
  onClose: () => void;
}) {
  const steps = {
    registration: useMutation(api.competitions.openRegistration),
    active: useMutation(api.competitions.start),
    ended: useMutation(api.competitions.end),
  };
  const to = from === null ? null : stepAfter(from);

  // Advisory only: Confirm is the same whatever they say.
  const warnings = useQuery(
    api.competitions.lifecycleWarnings,
    from === "registration" || from === "active" ? { competitionId } : "skip",
  );

  // A refusal stays in the dialog; the live scope shows where the Competition really is.
  const confirm = async () => {
    if (from === null || to === null) return;
    await steps[to]({ competitionId, from });
  };

  return (
    <ConfirmDialog
      open={from !== null}
      title={to === null ? "" : m[`lifecycle.confirmTitle.${to}`]()}
      body={to === null ? "" : m[`lifecycle.confirmBody.${to}`]()}
      confirmLabel={m["lifecycle.confirm"]()}
      destructive={to === "ended"}
      onConfirm={confirm}
      onClose={onClose}
    >
      {to !== null && to !== "registration" && <StepWarnings to={to} warnings={warnings} />}
    </ConfirmDialog>
  );
}

// What is still open before a step: the Teams below their minimum before Start,
// or the reviews still pending before End.
function StepWarnings({
  to,
  warnings,
}: {
  to: "active" | "ended";
  warnings: FunctionReturnType<typeof api.competitions.lifecycleWarnings> | undefined;
}) {
  if (warnings === undefined) {
    return <p className="text-body text-muted-foreground">{m["common.loading"]()}</p>;
  }
  if (to === "active") return <StartWarnings teams={warnings.teamsBelowMinimum} />;
  return (
    <ul className="list-disc pl-5 text-body">
      <li>{m["lifecycle.pendingEntries"]({ count: warnings.pendingEntries })}</li>
      <li>{m["lifecycle.pendingMissionClaims"]({ count: warnings.pendingMissionClaims })}</li>
    </ul>
  );
}

function StartWarnings({
  teams,
}: {
  teams: { teamId: string; name: string; memberCount: number }[];
}) {
  if (teams.length === 0) return <p>{m["lifecycle.noTeamsBelowMinimum"]()}</p>;
  return (
    <>
      <p>{m["lifecycle.teamsBelowMinimum"]()}</p>
      <ul className="list-disc pl-5">
        {teams.map((team) => (
          <li key={team.teamId}>
            {m["lifecycle.teamMemberCount"]({ name: team.name, count: team.memberCount })}
          </li>
        ))}
      </ul>
    </>
  );
}
