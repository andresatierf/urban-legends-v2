import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { can, DEFAULT_TIMEZONE, isTimezone, PRESET_KEYS, PRESETS, type PresetKey } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type FormEvent, useId, useState } from "react";
import {
  CompetitionDetailsFields,
  detailsError,
  detailsInstants,
  NO_DETAILS,
} from "~/components/CompetitionDetailsFields";
import { Shell } from "~/components/shell/Shell";
import { Forbidden } from "~/components/states";
import { Button } from "~/components/ui/button";
import { toastRefusal } from "~/lib/refusal";
import { useSession } from "~/lib/session";

export const Route = createFileRoute("/_signedIn/competitions/new")({
  component: NewCompetition,
});

// Outside any Competition, so the viewer's grants hold their System roles only.
function NewCompetition() {
  const session = useSession();
  return (
    <Shell>
      {session.state === "signedIn" && can(session.viewer.grants, "createCompetition") ? (
        <NewCompetitionForm userTimezone={session.viewer.user.timezone} />
      ) : (
        <Forbidden />
      )}
    </Shell>
  );
}

type Start = PresetKey | "blank";

// The dates are wall times in the zone the new Competition will have: the
// Preset's, or for Blank the creator's own when valid, as competitions.create
// decides it. A taken name only the server can know, so it comes back as a toast.
function NewCompetitionForm({ userTimezone }: { userTimezone: string | undefined }) {
  const create = useMutation(api.competitions.create);
  const navigate = useNavigate();
  const [start, setStart] = useState<Start>("2026");
  const [details, setDetails] = useState(NO_DETAILS);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const id = useId();

  const timezone =
    start === "blank"
      ? userTimezone !== undefined && isTimezone(userTimezone)
        ? userTimezone
        : DEFAULT_TIMEZONE
      : PRESETS[start].config.timezone;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const { name, description } = details;
    const at = detailsInstants(details.dates, timezone);
    const refused = detailsError(name, at);
    setError(refused);
    if (refused !== null) return;

    setPending(true);
    create({ name, description, start: start === "blank" ? { blank: true } : { preset: start }, ...at })
      .then((competitionId) =>
        navigate(
          start === "blank"
            ? { to: "/c/$competitionId/manage/configuration", params: { competitionId } }
            : { to: "/c/$competitionId/manage", params: { competitionId } },
        ),
      )
      .catch(toastRefusal)
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["page.newCompetition"]()}</h1>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium">{m["newCompetition.startingPoint"]()}</legend>
        {PRESET_KEYS.map((key) => (
          <StartOption
            key={key}
            id={`${id}-${key}`}
            checked={start === key}
            onChange={() => setStart(key)}
            label={PRESETS[key].label}
            description={PRESETS[key].description}
          />
        ))}
        <StartOption
          id={`${id}-blank`}
          checked={start === "blank"}
          onChange={() => setStart("blank")}
          label={m["newCompetition.blank"]()}
          description={m["newCompetition.blankDescription"]()}
        />
      </fieldset>

      <CompetitionDetailsFields value={details} onChange={setDetails} timezone={timezone} />

      {error !== null && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {m["newCompetition.create"]()}
        </Button>
      </div>
    </form>
  );
}

// The description is kept out of the label, so the radio is named by its label alone.
function StartOption({
  id,
  checked,
  onChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg px-4 py-3 ring-1 ring-foreground/10">
      <input
        id={id}
        type="radio"
        name="start"
        checked={checked}
        onChange={onChange}
        aria-describedby={`${id}-description`}
        className="mt-1 accent-primary"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <p id={`${id}-description`} className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}
