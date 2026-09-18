import { ConvexProvider, ConvexReactClient } from "convex/react";
import type { ReactNode } from "react";

const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
const client = new ConvexReactClient(url ?? "");

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
