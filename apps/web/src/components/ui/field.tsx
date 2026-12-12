import { m } from "@urban-legends/i18n";
import { createContext, type ReactNode, useContext, useId } from "react";
import { focusRing } from "~/lib/focusRing";
import { cn } from "~/lib/utils";

// Field (docs/design/components.md#patterns): a label, hint, error and counter
// around one control. It wires the control's name, `aria-describedby` and
// `aria-invalid` once, through context, so every control (Input, Textarea,
// Select, Combobox, CheckboxGroup, RadioGroup) reads them the same way.

/** The props a Field hands its control. Empty outside a Field. */
export type FieldControlProps = {
  id?: string | undefined;
  "aria-labelledby"?: string | undefined;
  "aria-describedby"?: string | undefined;
  "aria-invalid"?: true | undefined;
};

const FieldContext = createContext<FieldControlProps>({});

export function useFieldControl(): FieldControlProps {
  return useContext(FieldContext);
}

/** Past this share of its limit, a limited Field shows its "N of M" counter. */
const COUNTER_FROM = 0.8;

type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null | undefined;
  limit?: { length: number; max: number } | undefined;
  group?: boolean;
  /** For a control whose row already says what it is: the label is for screen readers only. */
  hideLabel?: boolean;
  className?: string;
  children: ReactNode;
};

/** The counter's text once `limit` is past COUNTER_FROM, else null. */
function counterText(limit: FieldProps["limit"]): string | null {
  if (limit === undefined || limit.length <= limit.max * COUNTER_FROM) return null;
  return m["common.counter"]({ count: limit.length, limit: limit.max });
}

/** What the control is told: its id, its label and the notes that describe it. */
function controlProps(
  id: string,
  group: boolean,
  notes: { hint: boolean; counter: boolean; error: boolean },
): FieldControlProps {
  const describedBy = (["hint", "counter", "error"] as const)
    .filter((note) => notes[note])
    .map((note) => `${id}-${note}`)
    .join(" ");
  return {
    id: group ? undefined : id,
    "aria-labelledby": `${id}-label`,
    "aria-describedby": describedBy === "" ? undefined : describedBy,
    "aria-invalid": notes.error ? true : undefined,
  };
}

/** One line under the label or the control; nothing when it has nothing to say. */
function FieldNote({
  id,
  className,
  children,
}: {
  id: string;
  className: string;
  children: ReactNode;
}) {
  if (children === undefined || children === null) return null;
  return (
    <p id={id} className={className}>
      {children}
    </p>
  );
}

/**
 * One labelled control. `group` is for a RadioGroup or CheckboxGroup: the label
 * names the group (`aria-labelledby`) rather than pointing at one input.
 * `limit` shows the counter past 80%; going over is an ordinary `error`, so the
 * control never carries a `maxLength`. Errors are tied to the control with
 * `aria-describedby` and `aria-invalid`.
 */
export function Field({
  label,
  hint,
  error = null,
  limit,
  group = false,
  hideLabel = false,
  className,
  children,
}: FieldProps) {
  const id = useId();
  const counter = counterText(limit);
  const control = controlProps(id, group, {
    hint: hint !== undefined,
    counter: counter !== null,
    error: error !== null,
  });
  const Label = group ? "div" : "label";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label
        id={`${id}-label`}
        htmlFor={group ? undefined : id}
        className={hideLabel ? "sr-only" : "text-body font-semibold"}
      >
        {label}
      </Label>
      <FieldNote id={`${id}-hint`} className="text-body text-muted-foreground">
        {hint}
      </FieldNote>
      <FieldContext.Provider value={control}>{children}</FieldContext.Provider>
      <FieldNote id={`${id}-counter`} className="text-caption text-muted-foreground tabular-nums">
        {counter}
      </FieldNote>
      <FieldNote id={`${id}-error`} className="text-body text-destructive">
        {error}
      </FieldNote>
    </div>
  );
}

/**
 * The control look every Field control shares: an Input-like box with the
 * contract focus ring (docs/design/accessibility-web.md#focus-indicator), danger
 * when invalid.
 */
export const fieldBox = `min-h-9 w-full rounded-lg border border-input bg-background px-3 text-body text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed aria-invalid:border-destructive ${focusRing} aria-invalid:focus-visible:outline-ring-danger`;
