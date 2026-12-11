import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { type ReactNode, useId } from "react";
import { useFieldControl } from "~/components/ui/field";
import { cn } from "~/lib/utils";
import { focusRing } from "~/lib/focusRing";

// RadioGroup and Radio (docs/design/components.md#radiogroup-and-radio-web-base-ui-new).
// A `--primary` dot; the label is the click target. No box around each option:
// whitespace separates them and the mark shows the selection.

/** One-of-many choice; its Field labels it (`group`). */
export function RadioGroup<Value extends string>({
  value,
  onValueChange,
  children,
  className,
}: {
  value: Value;
  onValueChange: (value: Value) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <RadioGroupPrimitive
      {...useFieldControl()}
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      className={cn("flex flex-col gap-3", className)}
    >
      {children}
    </RadioGroupPrimitive>
  );
}

/** A radio named by its label alone, with an optional description below it. */
export function Radio({
  value,
  label,
  description,
}: {
  value: string;
  label: ReactNode;
  description?: ReactNode;
}) {
  const descriptionId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label className="flex min-h-6 w-fit items-center gap-2 text-body font-semibold">
        <RadioPrimitive.Root
          value={value}
          aria-describedby={description === undefined ? undefined : descriptionId}
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background data-checked:border-primary",
            focusRing,
          )}
        >
          <RadioPrimitive.Indicator className="size-2 rounded-full bg-primary data-unchecked:hidden" />
        </RadioPrimitive.Root>
        {label}
      </label>
      {description !== undefined && (
        <p id={descriptionId} className="ms-6 text-body text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
