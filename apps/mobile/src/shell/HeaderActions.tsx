import { m } from "@urban-legends/i18n";
import { Link } from "expo-router";
import { Pressable, View } from "react-native";
import { UserIdentity } from "../components/UserIdentity";
import { useSession } from "../session/session";
import { InboxBell } from "./InboxBell";

/** Every tab's header, right side: the InboxBell, then the viewer's avatar into Profile. */
export function HeaderActions() {
  const session = useSession();

  return (
    <View className="mr-4 flex-row items-center gap-4">
      <InboxBell />
      {session.state === "signedIn" && (
        <Link href="/profile" asChild>
          <Pressable
            role="link"
            aria-label={m["shell.profile"]()}
            accessibilityShowsLargeContentViewer
            accessibilityLargeContentTitle={m["shell.profile"]()}
            hitSlop={8}
          >
            <UserIdentity user={session.viewer.user} variant="avatar" />
          </Pressable>
        </Link>
      )}
    </View>
  );
}
