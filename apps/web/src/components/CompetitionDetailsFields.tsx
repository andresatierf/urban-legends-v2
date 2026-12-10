import { m } from "@urban-legends/i18n";
import { type ReactNode, useId } from "react";
import { zonedInstant } from "~/lib/datetime";

// A Competition's name, description and four published dates, as creating it and
// editing its details both take them. The dates are wall times in `timezone`,
// which the fields name.

export const DATE_FIELDS = [
  { key: "registrationOpensAt", label: m["newCompetition.registrationOpensAt"] },
  { key: "registrationClosesAt", label: m["newCompetition.registrationClosesAt"] },
  { key: "startsAt", label: m["newCompetition.startsAt"] },
  { key: "endsAt", label: m["newCompetition.endsAt"] },
] as const;

export type DateKey = (typeof DATE_FIELDS)[number]["key"];

export type Details = { name: string; description: string; dates: Record<DateKey, string> };

export const NO_DETAILS: Details = {
  name: "",
  description: "",
  dates: { registrationOpensAt: "", registrationClosesAt: "", startsAt: "", endsAt: "" },
};

/** The instants the wall-time `dates` name in `timeZone`; NaN for an empty one. */
export function detailsInstants(
  dates: Details["dates"],
  timeZone: string,
): Record<DateKey, number> {
  return {
    registrationOpensAt: zonedInstant(dates.registrationOpensAt, timeZone),
    registrationClosesAt: zonedInstant(dates.registrationClosesAt, timeZone),
    startsAt: zonedInstant(dates.startsAt, timeZone),
    endsAt: zonedInstant(dates.endsAt, timeZone),
  };
}

/**
 * Why the server would refuse these details, or null. The checks mirror its
 * own, so a refused form never calls it; a taken name only the server can know.
 */
export function detailsError(name: string, at: Record<DateKey, number>): string | null {
  if (name.trim() === "") return m["newCompetition.nameRequired"]();
  // Negated, so an empty date (NaN) is refused too.
  if (!(at.registrationOpensAt < at.registrationClosesAt) || !(at.startsAt < at.endsAt)) {
    return m["error.invalidDates"]();
  }
  return null;
}

export const input =
  "w-full max-w-sm rounded-sm border border-input bg-transparent px-3 text-body outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60";

export function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-body font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

export function TextareaField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field id={id} label={label}>
      <textarea
        id={id}
        value={value}
        rows={3}
        onChange={(event) => onChange(event.target.value)}
        className={`${input} py-2`}
      />
    </Field>
  );
}

export function CompetitionDetailsFields({
  value,
  onChange,
  timezone,
  disabled = false,
}: {
  value: Details;
  /** Takes an update, as a `useState` setter does. */
  onChange: (update: (current: Details) => Details) => void;
  timezone: string;
  disabled?: boolean;
}) {
  const id = useId();

  return (
    <>
      <Field id={`${id}-name`} label={m["newCompetition.name"]()}>
        <input
          id={`${id}-name`}
          value={value.name}
          disabled={disabled}
          onChange={(e) => onChange((current) => ({ ...current, name: e.target.value }))}
          className={`${input} h-9`}
        />
      </Field>
      <Field id={`${id}-description`} label={m["newCompetition.description"]()}>
        <textarea
          id={`${id}-description`}
          value={value.description}
          disabled={disabled}
          onChange={(e) => onChange((current) => ({ ...current, description: e.target.value }))}
          rows={3}
          className={`${input} py-2`}
        />
      </Field>

      <div className="flex flex-col gap-3">
        <p className="text-body text-muted-foreground">{m["competition.timesIn"]({ timezone })}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {DATE_FIELDS.map(({ key, label }) => (
            <Field key={key} id={`${id}-${key}`} label={label()}>
              <input
                id={`${id}-${key}`}
                type="datetime-local"
                value={value.dates[key]}
                disabled={disabled}
                onChange={(e) =>
                  onChange((current) => ({
                    ...current,
                    dates: { ...current.dates, [key]: e.target.value },
                  }))
                }
                className={`${input} h-9`}
              />
            </Field>
          ))}
        </div>
      </div>
    </>
  );
}
