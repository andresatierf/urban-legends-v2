import { ADJUSTMENT_REASON_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Field } from "~/components/ui/field";
import { Textarea } from "~/components/ui/input";

/** Why a review rejection's reason is refused, on the Ledger's reason rule; null when it passes. */
export function reasonIssue(reason: string): string | null {
  const trimmed = reason.trim();
  return trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX
    ? m["error.invalidReason"]()
    : null;
}

/**
 * A required reason, as a review rejection and an Adjustment take it, with the
 * refusal it last met on it. The Ledger's limit shows as a counter, never a
 * `maxLength`: going over is an ordinary error.
 */
export function ReasonField({
  label = m["review.reason"](),
  value,
  onChange,
  error,
}: {
  label?: string;
  value: string;
  onChange: (reason: string) => void;
  error: string | null;
}) {
  return (
    <Field
      label={label}
      error={error}
      limit={{ length: value.trim().length, max: ADJUSTMENT_REASON_MAX }}
    >
      <Textarea value={value} required onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}
