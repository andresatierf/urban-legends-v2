import { ADJUSTMENT_REASON_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { input } from "~/components/CompetitionDetailsFields";

/** A review rejection's required reason, with the refusal it last met under it. */
export function ReasonField({
  id,
  value,
  onChange,
  error,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (reason: string) => void;
  error: string | null;
  invalid?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-body font-semibold">
        {m["review.reason"]()}
      </label>
      <textarea
        id={id}
        value={value}
        rows={3}
        required
        maxLength={ADJUSTMENT_REASON_MAX}
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        className={`${input} max-w-none py-2`}
      />
      {error !== null && (
        <p role="alert" className="text-body text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
