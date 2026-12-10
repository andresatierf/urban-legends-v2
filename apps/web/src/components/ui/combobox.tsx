import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { fieldBox, useFieldControl } from "~/components/ui/field";
import { listItem, listPopup } from "~/components/ui/select";

// Combobox (docs/design/components.md#combobox-web-base-ui): kept for the
// timezone picker, styled like Select. Its input takes its Field's name,
// description and invalid state.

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
      <ComboboxPrimitive.Input {...field} className={fieldBox} />
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={4} align="start" className="z-50">
          <ComboboxPrimitive.Popup className={listPopup}>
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
