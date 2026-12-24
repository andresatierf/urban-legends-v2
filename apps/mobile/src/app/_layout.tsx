import { ClerkConvexProviders } from "../session/ClerkConvexProviders";
import { RootLayout } from "../session/RootLayout";
import { createTelemetry } from "../telemetry/telemetry";

// Started as the app loads, before the first render, so a crash in it is reported too.
const telemetry = createTelemetry();

export default function Layout() {
  return <RootLayout Providers={ClerkConvexProviders} telemetry={telemetry} />;
}
