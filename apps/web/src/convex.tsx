import { ConvexProvider, ConvexReactClient } from "convex/react";
import { type ReactNode, useState } from "react";

function createClient() {
  const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
  if (!url) {
    throw new Error(
      "VITE_CONVEX_URL is not set. Copy apps/web/.env.example to apps/web/.env.local and paste the CONVEX_URL from packages/backend/.env.local.",
    );
  }
  return new ConvexReactClient(url);
}

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  // One client per provider instance, created on first render rather than at module
  // load so a missing URL surfaces as a readable error instead of a 500 at import time.
  const [client] = useState(createClient);
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
