import type { ReactNode } from "react";
import { Field, input } from "~/components/CompetitionDetailsFields";

// Generic form pieces: the one-line control class, a labelled native select,
// and a field's error line.

export const fieldControl = `${input} h-9`;

export function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <Field id={id} label={label}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={fieldControl}
      >
        {children}
      </select>
    </Field>
  );
}

/** A field's refusal, under it; nothing while it has none. Its id is the field's `aria-describedby`. */
export function FieldError({ id, error }: { id: string; error: string | null }) {
  if (error === null) return null;
  return (
    <p id={id} className="text-body text-destructive">
      {error}
    </p>
  );
}
