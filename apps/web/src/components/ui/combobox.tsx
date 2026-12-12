import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { fieldBox, useFieldControl } from "~/components/ui/field";
import { listItem, listPopup } from "~/components/ui/select";
import { cn } from "~/lib/utils";
import { ChevronDown } from "lucide-react";

// Combobox (docs/design/components.md#combobox-web-base-ui): kept for the
// timezone picker, styled like Select. The trigger shows the choice and takes
// its Field's name, description and invalid state; the search input opens in
// the popup. An input-as-trigger Combobox would make Base UI aria-hide the rest
// of the page while open, focusable controls included (axe aria-hidden-focus).

export function Combobox<Item>({
  items,
  value,
  onValueChange,
  itemToStringLabel,
  isItemEqualToValue,
  itemKey,
  empty,
  disabled,
}: {
  items: readonly Item[];
  value: Item;
  onValueChange: (item: Item) => void;
  itemToStringLabel: (item: Item) => string;
  isItemEqualToValue: (item: Item, selected: Item) => boolean;
  itemKey: (item: Item) => string;
  /** Shown when typing matches nothing. */
  empty: string;
  disabled?: boolean;
}) {
  const field = useFieldControl();
  return (
    <ComboboxPrimitive.Root
      items={items}
      value={value}
      onValueChange={(next) => next !== null && onValueChange(next)}
      itemToStringLabel={itemToStringLabel}
      isItemEqualToValue={isItemEqualToValue}
      disabled={disabled}
    >
      <ComboboxPrimitive.Trigger
        {...field}
        className={cn(fieldBox, "flex items-center justify-between gap-2 text-start")}
      >
        <ComboboxPrimitive.Value>
          {(item: Item) => <span className="truncate">{itemToStringLabel(item)}</span>}
        </ComboboxPrimitive.Value>
        <ComboboxPrimitive.Icon className="text-muted-foreground">
          <ChevronDown className="size-4" aria-hidden />
        </ComboboxPrimitive.Icon>
      </ComboboxPrimitive.Trigger>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={4} align="start" className="z-50">
          <ComboboxPrimitive.Popup aria-labelledby={field["aria-labelledby"]} className={listPopup}>
            <ComboboxPrimitive.Input
              aria-labelledby={field["aria-labelledby"]}
              className={cn(fieldBox, "mb-1")}
            />
            <ComboboxPrimitive.Empty className="px-2 py-1 text-body text-muted-foreground empty:hidden">
              {empty}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List>
              {(item: Item) => (
                <ComboboxPrimitive.Item key={itemKey(item)} value={item} className={listItem}>
                  {itemToStringLabel(item)}
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
}
