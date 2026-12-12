import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { FormSection } from "~/components/FormSection";
import { Field } from "~/components/ui/field";
import { Input, Textarea } from "~/components/ui/input";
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

/** What is wrong with each field of a details form; an empty object when nothing is. */
export type DetailsIssues = Partial<Record<"name" | DateKey, string>>;

/** The field each date pair's refusal sits on: the first empty one, else the one that ends it. */
function pairIssue(from: DateKey, to: DateKey, at: Record<DateKey, number>): DetailsIssues {
  const issue = m["error.invalidDates"]();
  if (Number.isNaN(at[from])) return { [from]: issue };
  // Negated, so an empty end (NaN) is refused too.
  if (!(at[from] < at[to])) return { [to]: issue };
  return {};
}

/**
 * Why the server would refuse these details, by field. The checks mirror its
 * own, so a refused form never calls it; a taken name only the server can know.
 */
export function detailsIssues(name: string, at: Record<DateKey, number>): DetailsIssues {
  return {
    ...(name.trim() === "" ? { name: m["newCompetition.nameRequired"]() } : {}),
    ...pairIssue("registrationOpensAt", "registrationClosesAt", at),
    ...pairIssue("startsAt", "endsAt", at),
  };
}

export function CompetitionDetailsFields({
  value,
  onChange,
  timezone,
  issues = {},
  disabled = false,
  before,
}: {
  value: Details;
  /** Takes an update, as a `useState` setter does. */
  onChange: (update: (current: Details) => Details) => void;
  timezone: string;
  issues?: DetailsIssues;
  disabled?: boolean;
  /** What the Details section shows above the name. */
  before?: ReactNode;
}) {
  return (
    <>
      <FormSection
        title={m["competitionDetails.section.details"]()}
        reason={m["competitionDetails.section.detailsReason"]()}
      >
        {before}
        <Field label={m["newCompetition.name"]()} error={issues.name}>
          <Input
            value={value.name}
            disabled={disabled}
            onChange={(e) => onChange((current) => ({ ...current, name: e.target.value }))}
            className="max-w-sm"
          />
        </Field>
        <Field label={m["newCompetition.description"]()}>
          <Textarea
            value={value.description}
            disabled={disabled}
            onChange={(e) => onChange((current) => ({ ...current, description: e.target.value }))}
            className="max-w-sm"
          />
        </Field>
      </FormSection>

      <FormSection
        title={m["competitionDetails.section.dates"]()}
        reason={m["competitionDetails.section.datesReason"]()}
      >
        <p className="text-body text-muted-foreground">{m["competition.timesIn"]({ timezone })}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {DATE_FIELDS.map(({ key, label }) => (
            <Field key={key} label={label()} error={issues[key]}>
              <Input
                type="datetime-local"
                value={value.dates[key]}
                disabled={disabled}
                onChange={(e) =>
                  onChange((current) => ({
                    ...current,
                    dates: { ...current.dates, [key]: e.target.value },
                  }))
                }
                className="max-w-sm"
              />
            </Field>
          ))}
        </div>
      </FormSection>
    </>
  );
}
