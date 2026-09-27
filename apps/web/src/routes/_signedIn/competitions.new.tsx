import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { can, DEFAULT_TIMEZONE, isTimezone, PRESET_KEYS, PRESETS, type PresetKey } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { Shell } from "~/components/shell/Shell";
import { Forbidden } from "~/components/states";
import { Button } from "~/components/ui/button";
import { zonedInstant } from "~/lib/datetime";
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

const DATE_FIELDS = [
  { key: "registrationOpensAt", label: m["newCompetition.registrationOpensAt"] },
  { key: "registrationClosesAt", label: m["newCompetition.registrationClosesAt"] },
  { key: "startsAt", label: m["newCompetition.startsAt"] },
  { key: "endsAt", label: m["newCompetition.endsAt"] },
] as const;

type DateKey = (typeof DATE_FIELDS)[number]["key"];

const NO_DATES: Record<DateKey, string> = { registrationOpensAt: "", registrationClosesAt: "", startsAt: "", endsAt: "" };

const input =
  "w-full max-w-sm rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

// The dates are wall times in the zone the new Competition will have: the
// Preset's, or for Blank the creator's own when valid, as competitions.create
// decides it. The checks mirror the server's, so a refused form never calls it;
// a taken name only the server can know, so it comes back as a toast.
function NewCompetitionForm({ userTimezone }: { userTimezone: string | undefined }) {
  const create = useMutation(api.competitions.create);
  const navigate = useNavigate();
  const [start, setStart] = useState<Start>("2026");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dates, setDates] = useState(NO_DATES);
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
    const at = {
      registrationOpensAt: zonedInstant(dates.registrationOpensAt, timezone),
      registrationClosesAt: zonedInstant(dates.registrationClosesAt, timezone),
      startsAt: zonedInstant(dates.startsAt, timezone),
      endsAt: zonedInstant(dates.endsAt, timezone),
    };
    if (name.trim() === "") return setError(m["newCompetition.nameRequired"]());
    // Negated, so an empty date (NaN) is refused too.
    if (!(at.registrationOpensAt < at.registrationClosesAt) || !(at.startsAt < at.endsAt)) {
      return setError(m["error.invalidDates"]());
    }

    setError(null);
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

      <Field id={`${id}-name`} label={m["newCompetition.name"]()}>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`${input} h-9`}
        />
      </Field>
      <Field id={`${id}-description`} label={m["newCompetition.description"]()}>
        <textarea
          id={`${id}-description`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={`${input} py-2`}
        />
      </Field>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{m["competition.timesIn"]({ timezone })}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {DATE_FIELDS.map(({ key, label }) => (
            <Field key={key} id={`${id}-${key}`} label={label()}>
              <input
                id={`${id}-${key}`}
                type="datetime-local"
                value={dates[key]}
                onChange={(e) => setDates((current) => ({ ...current, [key]: e.target.value }))}
                className={`${input} h-9`}
              />
            </Field>
          ))}
        </div>
      </div>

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

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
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
