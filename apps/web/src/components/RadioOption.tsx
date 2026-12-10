// One radio of a fieldset, with a description beside its label. The description
// is kept out of the label, so the radio is named by its label alone.
export function RadioOption({
  id,
  name,
  checked,
  onChange,
  label,
  description,
}: {
  id: string;
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg px-4 py-3 ring-1 ring-foreground/10">
      <input
        id={id}
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        aria-describedby={`${id}-description`}
        className="mt-1 accent-primary"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-body font-semibold">
          {label}
        </label>
        <p id={`${id}-description`} className="text-body text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}
