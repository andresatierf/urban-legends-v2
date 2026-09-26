import { m } from "@urban-legends/i18n";
import { Text, View } from "react-native";
import { useSession } from "../../session/session";

// A placeholder until the signed-in shell lands.
export default function Home() {
  const session = useSession();
  if (session.state !== "signedIn") return null;
  return (
    <View className="flex-1 items-center justify-center bg-background p-6">
      <Text className="font-sans text-foreground">
        {m["session.signedInAs"]({ name: session.viewer.user.displayName })}
      </Text>
    </View>
  );
}
