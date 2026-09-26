import { ClerkConvexProviders } from "../session/ClerkConvexProviders";
import { RootLayout } from "../session/RootLayout";

export default function Layout() {
  return <RootLayout Providers={ClerkConvexProviders} />;
}
