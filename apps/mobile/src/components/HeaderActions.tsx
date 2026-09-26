import { m } from "@urban-legends/i18n";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSession } from "../session/session";
import { UserIdentity } from "./UserIdentity";

/** Every tab's header: the Inbox bell, then the viewer's avatar into Profile. */
export function HeaderActions() {
  const session = useSession();

  return (
    <View className="mr-4 flex-row items-center gap-4">
      <Link href="/inbox" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={m["shell.inbox"]()} hitSlop={8}>
          <Text className="text-xl text-foreground">🔔</Text>
        </Pressable>
      </Link>
      {session.state === "signedIn" && (
        <Link href="/profile" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel={m["shell.profile"]()} hitSlop={8}>
            <UserIdentity user={session.viewer.user} variant="avatar" />
          </Pressable>
        </Link>
      )}
    </View>
  );
}
