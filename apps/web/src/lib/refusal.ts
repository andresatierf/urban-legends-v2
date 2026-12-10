import { refusalMessage } from "@urban-legends/domain";
import { useState } from "react";

export { refusalCode, refusalMessage } from "@urban-legends/domain";

// A refused write is shown where it happened, as an InlineAlert, never a toast
// (docs/design/components.md#toast). These hooks hold it; pass `refused` to
// `<InlineAlert focus={refused}>{refused?.text}</InlineAlert>`, which takes
// focus each time a new one arrives.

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
  const run = <T>(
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
