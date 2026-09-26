import { createFileRoute } from "@tanstack/react-router";
import { SignedInGate } from "~/components/session";

// The sections only a signed-in User reaches. It sits under the Competition's
// layout, so an unknown id or a hidden draft is not-found before it asks.
export const Route = createFileRoute("/c/$competitionId/_signedIn")({
  component: SignedInGate,
});
