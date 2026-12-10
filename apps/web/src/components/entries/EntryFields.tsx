import { m } from "@urban-legends/i18n";
import { Field, input } from "~/components/CompetitionDetailsFields";

// The fields an Entry is recorded and edited with.

export function TierSelect({
  id,
  value,
  onChange,
  tiers,
}: {
  id: string;
  value: string;
  onChange: (tier: string) => void;
  tiers: readonly { key: string; label: string }[];
}) {
  return (
    <Field id={id} label={m["entry.tier"]()}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${input} h-9`}
      >
        {tiers.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// `value` is a `datetime-local` wall time in `timeZone`, which the hint names.
export function OccurredAtField({
  id,
  value,
  onChange,
  timeZone,
}: {
  id: string;
  value: string;
  onChange: (when: string) => void;
  timeZone: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Field id={id} label={m["entry.occurredAt"]()}>
        <input
          id={id}
          type="datetime-local"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${input} h-9`}
        />
      </Field>
      <p className="text-body text-muted-foreground">
        {m["competition.timesIn"]({ timezone: timeZone })}
      </p>
    </div>
  );
}
