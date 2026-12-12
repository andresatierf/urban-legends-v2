import { m } from "@urban-legends/i18n";
import { useRef, useState } from "react";
import type { View } from "react-native";
import { announce } from "../a11y/announce";
import { FieldButton } from "./Field";
import { RadioGroup } from "./Choice";
import { Sheet } from "./Sheet";

/**
 * A list's filter on mobile (docs/design/screens.md#lists): a FieldButton named by
 * its label and value that opens a Sheet of radios. Picking one applies it, closes
 * the Sheet and announces what the list now shows.
 */
export function ListFilter<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<View>(null);
  const labelOf = (chosen: Value) =>
    options.find((option) => option.value === chosen)?.label ?? chosen;

  const choose = (chosen: Value) => {
    setOpen(false);
    onChange(chosen);
    announce(m["list.filterApplied"]({ value: labelOf(chosen) }));
  };

  return (
    <>
      <FieldButton
        ref={trigger}
        label={label}
        value={labelOf(value)}
        expanded={open}
        onPress={() => setOpen(true)}
      />
      {open && (
        <Sheet title={label} trigger={trigger} onClose={() => setOpen(false)}>
          <RadioGroup label={label} hideLabel options={options} value={value} onChange={choose} />
        </Sheet>
      )}
    </>
  );
}
