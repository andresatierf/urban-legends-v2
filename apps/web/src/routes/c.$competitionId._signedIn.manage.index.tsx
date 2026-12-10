import { AlertDialog } from "@base-ui/react/alert-dialog";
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
import { StatusBadge } from "~/components/StatusBadge";
import { Button, buttonVariants } from "~/components/ui/button";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";
import { wallTime } from "~/lib/datetime";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { toastRefusal } from "~/lib/refusal";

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
// them. A taken name only the server can know, so it comes back as a toast.
function DetailsForm({ competition }: { competition: ScopedCompetition }) {
  const updateDetails = useMutation(api.competitions.updateDetails);
  const [details, setDetails] = useState(() => storedDetails(competition));
  const [issues, setIssues] = useState<DetailsIssues>({});
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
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
    updateDetails({ competitionId: competition._id, name, description, ...at })
      .then(() => toast.success(m["lifecycle.detailsSaved"]()))
      .catch(toastRefusal)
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

      {!ended && (
        <div>
          <Button type="submit" size="lg" disabled={pending}>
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
        <StatusBadge status={competition.status} />
        {next !== null && (
          <Button size="lg" onClick={() => setConfirming(competition.status)}>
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
  const [pending, setPending] = useState(false);
  const to = from === null ? null : stepAfter(from);

  // Advisory only: Confirm is the same whatever they say.
  const warnings = useQuery(
    api.competitions.lifecycleWarnings,
    from === "registration" || from === "active" ? { competitionId } : "skip",
  );

  // A refusal is a toast; the live scope then shows where the Competition really is.
  const confirm = () => {
    if (from === null || to === null) return;
    setPending(true);
    steps[to]({ competitionId, from })
      .catch(toastRefusal)
      .finally(() => {
        setPending(false);
        onClose();
      });
  };

  return (
    <AlertDialog.Root open={from !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-scrim" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-md max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-background p-6 shadow-elevation ring-1 ring-foreground/10 outline-none">
          {to !== null && (
            <>
              <AlertDialog.Title className={sectionHeading}>
                {m[`lifecycle.confirmTitle.${to}`]()}
              </AlertDialog.Title>
              <AlertDialog.Description className="text-body text-muted-foreground">
                {m[`lifecycle.confirmBody.${to}`]()}
              </AlertDialog.Description>
              {to !== "registration" && (
                <div className="text-body">
                  {warnings === undefined ? (
                    <p className="text-muted-foreground">{m["common.loading"]()}</p>
                  ) : to === "active" ? (
                    <StartWarnings teams={warnings.teamsBelowMinimum} />
                  ) : (
                    <ul className="list-disc pl-5">
                      <li>{m["lifecycle.pendingEntries"]({ count: warnings.pendingEntries })}</li>
                      <li>
                        {m["lifecycle.pendingMissionClaims"]({
                          count: warnings.pendingMissionClaims,
                        })}
                      </li>
                    </ul>
                  )}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <AlertDialog.Close className={buttonVariants({ variant: "outline" })}>
                  {m["common.cancel"]()}
                </AlertDialog.Close>
                <Button onClick={confirm} disabled={pending}>
                  {m["lifecycle.confirm"]()}
                </Button>
              </div>
            </>
          )}
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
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
