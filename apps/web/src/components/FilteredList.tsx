import { type ReactNode, useRef } from "react";
import { EmptyState } from "~/components/states";
import { Button } from "~/components/ui/button";
import { Field } from "~/components/ui/field";
import { Select, type SelectOption } from "~/components/ui/select";

/**
 * docs/design/screens.md#lists-grouped-for-your-own-work-flat-with-filters-otherwise:
 * a cross-cutting list's labelled filter Select, then its rows, or, filtered
 * to nothing, one sentence with a way back to everything.
 */
export function FilteredList<Value extends string>({
  label,
  value,
  onChange,
  options,
  everything,
  empty,
  clear,
  shown,
  children,
}: {
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  options: readonly SelectOption<Value>[];
  /** The option that shows every row, which `clear` goes back to. */
  everything: Value;
  /** The sentence for a filter that leaves nothing, and the label of its way back. */
  empty: string;
  clear: string;
  shown: number;
  children: ReactNode;
}) {
  const filter = useRef<HTMLDivElement>(null);
  // The way back unmounts with the sentence, so focus goes back to the filter it reset.
  const clearFilter = () => {
    onChange(everything);
    filter.current?.querySelector<HTMLElement>("[role=combobox]")?.focus();
  };
  return (
    <>
      <div ref={filter} className="contents">
        <Field label={label} className="w-48">
          <Select value={value} onValueChange={onChange} options={options} />
        </Field>
      </div>
      {shown === 0 ? (
        <EmptyState
          sentence={empty}
          action={
            <Button variant="outline" onClick={clearFilter}>
              {clear}
            </Button>
          }
        />
      ) : (
        children
      )}
    </>
  );
}
