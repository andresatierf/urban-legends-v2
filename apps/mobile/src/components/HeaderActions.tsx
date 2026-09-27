import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSession } from "../session/session";
import { UserIdentity } from "./UserIdentity";

/** Every tab's header: the Inbox bell with its unread count, then the viewer's avatar into Profile. */
export function HeaderActions() {
  const session = useSession();
  const unread = useQuery(api.notifications.unreadCount, {});
  // No badge while loading or at zero; a capped count is only a floor.
  const badge =
    unread === undefined || unread.count === 0 ? undefined : unread.capped ? "99+" : String(unread.count);

  return (
    <View className="mr-4 flex-row items-center gap-4">
      <Link href="/inbox" asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={badge === undefined ? m["shell.inbox"]() : m["shell.inboxUnread"]({ count: badge })}
          hitSlop={8}
        >
          <Text className="text-xl text-foreground">🔔</Text>
          {badge !== undefined && (
            <Text
              testID="inbox-badge"
              className="absolute -right-2 -top-1 min-w-4 rounded-full bg-primary px-1 text-center font-sans text-xs text-primary-foreground"
            >
              {badge}
            </Text>
          )}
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
