import { ENTRY_DESCRIPTION_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Field } from "~/components/ui/field";
import { Input, Textarea } from "~/components/ui/input";
import { Select } from "~/components/ui/select";

// The fields an Entry is recorded and edited with.

export function TierSelect({
  value,
  onChange,
  tiers,
}: {
  value: string;
  onChange: (tier: string) => void;
  tiers: readonly { key: string; label: string }[];
}) {
  return (
    <Field label={m["entry.tier"]()}>
      <Select
        value={value}
        onValueChange={onChange}
        options={tiers.map(({ key, label }) => ({ value: key, label }))}
        className="max-w-sm"
      />
    </Field>
  );
}

// `value` is a `datetime-local` wall time in `timeZone`, which the hint names.
export function OccurredAtField({
  value,
  onChange,
  timeZone,
  error,
}: {
  value: string;
  onChange: (when: string) => void;
  timeZone: string;
  error?: string | undefined;
}) {
  return (
    <Field
      label={m["entry.occurredAt"]()}
      hint={m["competition.timesIn"]({ timezone: timeZone })}
      error={error}
    >
      <Input
        type="datetime-local"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="max-w-sm"
      />
    </Field>
  );
}

export type EntryIssues = { when?: string; description?: string };

/** What the Entry form refuses before writing: a wall time outside the zone, too long a description. */
export function entryIssues(occurredAt: number, description: string): EntryIssues {
  return {
    ...(Number.isNaN(occurredAt) && { when: m["error.occurredOutsideWindow"]() }),
    ...(description.trim().length > ENTRY_DESCRIPTION_MAX && {
      description: m["entry.descriptionTooLong"]({ max: ENTRY_DESCRIPTION_MAX }),
    }),
  };
}

export function DescriptionField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (description: string) => void;
  error?: string | undefined;
}) {
  return (
    <Field
      label={m["entry.description"]()}
      error={error}
      limit={{ length: value.trim().length, max: ENTRY_DESCRIPTION_MAX }}
    >
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}
