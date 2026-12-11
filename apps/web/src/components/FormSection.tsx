import { Link, type LinkProps } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { type ReactNode, useId } from "react";
import { Button, buttonVariants } from "~/components/ui/button";

// docs/design/screens.md#forms-sections-with-side-labels-short-forms-in-a-dialog:
// a page form is headed sections, each with a one-line reason. From `lg` the
// heading and reason sit in a left column and the Fields on the right, with a
// hairline between sections; below `lg` they stack. The actions come last.

/** The column a page form's heading column takes from `lg`; actions line up past it. */
const SIDE = "lg:grid-cols-[14rem_minmax(0,1fr)]";

/** One headed section of a page form: `title` (an `h2`) and its `reason`, then the Fields. */
export function FormSection({
  title,
  reason,
  children,
}: {
  title: string;
  reason?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={`grid gap-4 border-t border-border pt-6 lg:gap-8 ${SIDE}`}
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-title font-semibold">
          {title}
        </h2>
        {reason !== undefined && <p className="text-body text-muted-foreground">{reason}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  );
}

/**
 * The end of a page form: the refusal, if any (`alert`, an InlineAlert, which
 * takes focus), then the `default` submit and a `secondary` Cancel back to
 * `cancel`. Submit is never disabled for validation, only while `pending`.
 */
export function FormActions({
  submit,
  pending,
  cancel,
  alert,
}: {
  submit: string;
  pending: boolean;
  cancel?: LinkProps | undefined;
  alert?: ReactNode;
}) {
  return (
    <div className={`grid gap-4 border-t border-border pt-6 lg:gap-8 ${SIDE}`}>
      <div className="flex flex-col gap-4 lg:col-start-2">
        {alert}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" pending={pending}>
            {submit}
          </Button>
          {cancel !== undefined && (
            <Link {...cancel} className={buttonVariants({ variant: "secondary" })}>
              {m["common.cancel"]()}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
