import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { cn } from "~/lib/utils";

// docs/design/components.md#textlink-both-new: a standalone or inline link in `--primary`,
// underlined, with the contract focus ring (docs/design/accessibility-web.md#focus-indicator).
const textLinkClass =
  "rounded-sm text-primary underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function TextAnchor({ className, children, ...props }: ComponentProps<"a">) {
  return (
    <a className={cn(textLinkClass, className)} {...props}>
      {children}
    </a>
  );
}

/** A router Link styled as a TextLink; takes `to`, `params` and `search` like `Link`. */
const TextLink = createLink(TextAnchor);

export { TextLink, textLinkClass };
