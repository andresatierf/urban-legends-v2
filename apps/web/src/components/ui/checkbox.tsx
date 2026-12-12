import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { Check, Minus } from "lucide-react";
import { type ReactNode, useId } from "react";
import { useFieldControl } from "~/components/ui/field";
import { cn } from "~/lib/utils";
import { focusRing } from "~/lib/focusRing";

// Checkbox and CheckboxGroup (docs/design/components.md#checkbox-and-checkboxgroup-web-base-ui-new).
// A 16px box; checked is a `--primary` fill with a `--primary-foreground` check.
// The label is the click target, and each row is at least 24px tall.

/**
 * One checkbox and its label. Inside a CheckboxGroup it takes a `value` and the
 * group holds the state; alone it is controlled by `checked`. `disabledReason`
 * makes it disabled with a reason: focusable, inert, and described by the
 * reason (docs/design/accessibility-web.md#forms).
 */
export function Checkbox({
  value,
  checked,
  indeterminate,
  onCheckedChange,
  disabledReason,
  children,
  className,
}: {
  value?: string;
  checked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabledReason?: string;
  children: ReactNode;
  className?: string;
}) {
  const reasonId = useId();
  const inert = disabledReason !== undefined;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="flex min-h-6 w-fit items-center gap-2 text-body">
        <CheckboxPrimitive.Root
          value={value}
          checked={checked}
          indeterminate={indeterminate}
          onCheckedChange={(next) => !inert && onCheckedChange?.(next)}
          aria-disabled={inert || undefined}
          aria-describedby={inert ? reasonId : undefined}
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-sm border border-input bg-background text-primary-foreground aria-disabled:cursor-not-allowed data-indeterminate:border-primary data-indeterminate:bg-primary data-checked:border-primary data-checked:bg-primary",
            focusRing,
          )}
        >
          <CheckboxPrimitive.Indicator
            keepMounted
            className="flex data-unchecked:hidden"
            render={(props, state) => (
              <span {...props}>
                {state.indeterminate ? (
                  <Minus className="size-3" aria-hidden />
                ) : (
                  <Check className="size-3" aria-hidden />
                )}
              </span>
            )}
          />
        </CheckboxPrimitive.Root>
        {children}
      </label>
      {inert && (
        <p id={reasonId} className="text-body text-muted-foreground">
          {disabledReason}
        </p>
      )}
    </div>
  );
}

/** Checkboxes that share one list of values; its Field labels it. */
export function CheckboxGroup({
  value,
  onValueChange,
  children,
  className,
}: {
  value: string[];
  onValueChange: (value: string[]) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <CheckboxGroupPrimitive
      {...useFieldControl()}
      value={value}
      onValueChange={(next) => onValueChange(next)}
      className={cn("flex flex-col gap-1", className)}
    >
      {children}
    </CheckboxGroupPrimitive>
  );
}
