import { cva } from "class-variance-authority";
import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "~/lib/utils";

// InlineAlert (docs/design/components.md#patterns): a form-level, query or
// action refusal shown where it happened, never a toast. `role=alert`, on the
// tone's `-subtle` background. It takes focus when it appears as the result of
// an action (`focus`), so the keyboard user lands on what to fix.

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
  focus?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus, children]);
  return (
    <div ref={ref} role="alert" tabIndex={-1} className={cn(inlineAlert({ tone }), className)}>
      {children}
    </div>
  );
}
