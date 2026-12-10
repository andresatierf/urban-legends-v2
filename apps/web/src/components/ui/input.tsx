import { mergeProps } from "@base-ui/react/merge-props";
import type { ComponentProps } from "react";
import { fieldBox, useFieldControl } from "~/components/ui/field";
import { cn } from "~/lib/utils";

// Input and Textarea (docs/design/components.md#input-and-textarea). Inside a
// Field they take its id, name, description and invalid state.

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...mergeProps(useFieldControl(), props)} className={cn(fieldBox, className)} />;
}

/** Grows with its content up to 8 lines, then scrolls. */
export function Textarea({ className, rows = 3, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      {...mergeProps(useFieldControl(), props)}
      rows={rows}
      className={cn(fieldBox, "field-sizing-content max-h-[calc(8lh+1rem)] py-2", className)}
    />
  );
}
