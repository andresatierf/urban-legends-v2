import { cva } from "class-variance-authority";
import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "~/lib/utils";

// InlineAlert (docs/design/components.md#patterns): a form-level, query or
// action refusal shown where it happened, never a toast. `role=alert`, on the
// tone's `-subtle` background. It takes focus when it appears as the result of
// an action (`focus`), so the keyboard user lands on what to fix. With nothing
// to say it renders nothing, so `{refused?.text}` can sit in place.

const inlineAlert = cva(
  "rounded-lg px-3 py-2 text-body outline-offset-2 outline-ring focus-visible:outline-2",
  {
    variants: {
      tone: {
        danger: "bg-destructive-subtle text-destructive",
        warning: "bg-warning-subtle text-warning",
        info: "bg-info-subtle text-info",
        success: "bg-success-subtle text-success",
      },
    },
    defaultVariants: { tone: "danger" },
  },
);

export function InlineAlert({
  tone,
  focus = false,
  className,
  children,
}: {
  tone?: "danger" | "warning" | "info" | "success";
  /**
   * Take focus on showing. A value (a `Refused`) also takes it again whenever
   * it changes, so the same words refused twice are read out twice.
   */
  focus?: boolean | object | null;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focus !== false && focus !== null) ref.current?.focus();
  }, [focus, children]);
  if (children === undefined || children === null || children === false) return null;
  return (
    <div ref={ref} role="alert" tabIndex={-1} className={cn(inlineAlert({ tone }), className)}>
      {children}
    </div>
  );
}
