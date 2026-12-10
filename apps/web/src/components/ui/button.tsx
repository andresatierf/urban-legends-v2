import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Spinner } from "~/components/ui/spinner";
import { cn } from "~/lib/utils";

// docs/design/components.md#button: six variants, four sizes. Heights are minimums so labels wrap.
// Focus is the contract ring (docs/design/accessibility-web.md#focus-indicator): 2px, offset 2px,
// `--ring`, or `--ring-danger` on the destructive variants and invalid controls.
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-transparent bg-clip-padding text-center text-body font-semibold transition-colors duration-(--motion-fast) ease-motion select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-muted aria-disabled:text-muted-foreground aria-invalid:focus-visible:outline-ring-danger [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),var(--foreground)_12%)] active:bg-[color-mix(in_oklch,var(--primary),var(--foreground)_20%)]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground active:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)] aria-expanded:bg-accent",
        outline:
          "border-border hover:bg-accent hover:text-accent-foreground active:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)] aria-expanded:bg-accent",
        ghost:
          "hover:bg-accent hover:text-accent-foreground active:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)] aria-expanded:bg-accent",
        "destructive-outline":
          "border-ring-danger text-destructive hover:bg-destructive-subtle focus-visible:outline-ring-danger active:bg-[color-mix(in_oklch,var(--destructive-subtle),var(--destructive)_12%)]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-[color-mix(in_oklch,var(--destructive),var(--foreground)_12%)] focus-visible:outline-ring-danger active:bg-[color-mix(in_oklch,var(--destructive),var(--foreground)_20%)]",
      },
      size: {
        default: "min-h-9 px-3 py-1",
        sm: "min-h-8 px-2 py-1",
        icon: "size-9 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /**
     * A request is in flight: the label is hidden behind a centred spinner (keeping the width
     * and the accessible name), and the button is natively disabled and `aria-busy`.
     */
    pending?: boolean;
  };

function Button({
  className,
  variant = "default",
  size = "default",
  pending = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={pending || disabled}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending ? (
        <>
          <span className="inline-flex items-center justify-center gap-2 opacity-0">
            {children}
          </span>
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
