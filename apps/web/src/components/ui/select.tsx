import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { fieldBox, useFieldControl } from "~/components/ui/field";
import { cn } from "~/lib/utils";

// Select (docs/design/components.md#select-web-base-ui-new): replaces every
// native `select` (ADR-0013). The trigger looks like an Input and takes its
// Field's name, description and invalid state.

/** The floating list Select and Combobox share: `--popover`, `--elevation`, `--radius`. */
export const listPopup =
  "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-elevation";

/**
 * One choice in a Select or Combobox list. Highlighted (arrow keys or pointer),
 * it gets the neutral tint and the inset ring
 * (docs/design/accessibility-web.md#focus-indicator).
 */
export const listItem =
  "flex min-h-6 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-body outline-ring select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:outline-2 data-highlighted:-outline-offset-2";

export type SelectOption<Value extends string> = { value: Value; label: string };

export function Select<Value extends string>({
  value,
  onValueChange,
  options,
  placeholder,
  name,
  disabled,
  className,
}: {
  /** "" while nothing is chosen, which shows `placeholder`. */
  value: Value | "";
  onValueChange: (value: Value) => void;
  options: readonly SelectOption<Value>[];
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}) {
  const field = useFieldControl();
  return (
    <SelectPrimitive.Root
      value={value === "" ? null : value}
      onValueChange={(next) => next !== null && onValueChange(next)}
      items={options}
      name={name}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        {...field}
        className={cn(fieldBox, "flex items-center justify-between gap-2 text-start", className)}
      >
        <SelectPrimitive.Value
          placeholder={placeholder}
          className="truncate data-placeholder:text-muted-foreground"
        />
        <SelectPrimitive.Icon className="text-muted-foreground">
          <ChevronDown className="size-4" aria-hidden />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50">
          <SelectPrimitive.Popup className={listPopup}>
            <SelectPrimitive.List>
              {options.map((option) => (
                <SelectPrimitive.Item key={option.value} value={option.value} className={listItem}>
                  <SelectPrimitive.ItemText className="flex-1">
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check className="size-4" aria-hidden />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
