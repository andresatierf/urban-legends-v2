import { createFileRoute } from "@tanstack/react-router";
import { SignedInGate } from "~/components/session";

export const Route = createFileRoute("/_signedIn")({
  component: SignedInGate,
});
