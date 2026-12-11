import { m } from "@urban-legends/i18n";
import { useState } from "react";
import { announce } from "../a11y/announce";
import { FieldButton } from "./Field";
import { RadioGroup } from "./RadioGroup";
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
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const [open, setOpen] = useState(false);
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
        label={label}
        value={labelOf(value)}
        expanded={open}
        onPress={() => setOpen(true)}
      />
      {open && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          <RadioGroup label={label} options={options} value={value} onChange={choose} />
        </Sheet>
      )}
    </>
  );
}
