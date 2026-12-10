import { createContext, type ReactNode, useCallback, useContext, useState } from "react";

// docs/design/components.md#patterns: one polite announcer for the results of
// what the user just did. Mounted once at the root; anything below announces
// through `useAnnounce()`.

const AnnounceContext = createContext<(message: string) => void>(() => {});

export function StatusLine({ children }: { children: ReactNode }) {
  // A counter keyed into the node makes a repeated message a fresh announcement.
  const [said, setSaid] = useState({ message: "", n: 0 });
  const announce = useCallback(
    (message: string) => setSaid((last) => ({ message, n: last.n + 1 })),
    [],
  );
  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      {/* An `output` is a polite status region. */}
      <output aria-live="polite" className="sr-only">
        <span key={said.n}>{said.message}</span>
      </output>
    </AnnounceContext.Provider>
  );
}

/** Announces `message` politely through the page's StatusLine. */
export function useAnnounce() {
  return useContext(AnnounceContext);
}
