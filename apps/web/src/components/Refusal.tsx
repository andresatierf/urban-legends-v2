import { refusalMessage } from "@urban-legends/domain";
import { useEffect, useRef, useState } from "react";

// A refused write, shown where it happened instead of in a toast
// (docs/design/components.md#toast: no error toasts anywhere). The alert takes
// focus so the refusal is read out and the next Tab starts from it.

/** The last refusal a section or dialog met; a new one is a new object, so it is focused again. */
export type Refused = { text: string } | null;

/**
 * Holds a control's refusal: `refuse` takes the thrown error, `say` the words
 * themselves, and `clear` drops it before a retry.
 */
export function useRefusal(text: (error: unknown) => string = refusalMessage) {
  const [refused, setRefused] = useState<Refused>(null);
  const say = (words: string) => setRefused({ text: words });
  return {
    refused,
    refuse: (error: unknown) => say(text(error)),
    say,
    clear: () => setRefused(null),
  };
}

/** The refusal as an alert, focused each time a new one arrives. */
export function Refusal({ refused }: { refused: Refused }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (refused !== null) ref.current?.focus();
  }, [refused]);
  if (refused === null) return null;
  return (
    <p ref={ref} role="alert" tabIndex={-1} className="text-body text-destructive">
      {refused.text}
    </p>
  );
}

/**
 * One write at a time with its refusal. `check` records the form's own issue
 * (null when there is none) and says whether to go on; `run` clears the last
 * refusal, marks the write in flight, then calls `done` with its result. A
 * refusal goes to `onField` first, which returns true when it put the refusal
 * on a field (through `setIssue`); anything else becomes the alert.
 */
export function useWrite(text?: (error: unknown) => string) {
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState<string | null>(null);
  const { refused, refuse, clear } = useRefusal(text);
  const run = <T,>(
    write: () => Promise<T>,
    { done, onField }: { done: (value: T) => unknown; onField?: (error: unknown) => boolean },
  ) => {
    setPending(true);
    clear();
    write()
      .then(done, (error: unknown) => {
        if (onField?.(error) !== true) refuse(error);
      })
      .finally(() => setPending(false));
  };
  const check = (found: string | null) => {
    setIssue(found);
    return found === null;
  };
  return { pending, issue, setIssue, check, refused, run, clear };
}
