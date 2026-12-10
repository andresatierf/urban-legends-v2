import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Link } from "expo-router";
import { Bell } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { unreadBadge } from "../notifications/badge";
import { useSession } from "../session/session";
import { useThemeColors } from "../theme/colors";
import { UserIdentity } from "./UserIdentity";

/** Every tab's header: the Inbox bell with its unread count, then the viewer's avatar into Profile. */
export function HeaderActions() {
  const session = useSession();
  const colors = useThemeColors();
  const badge = unreadBadge(useQuery(api.notifications.unreadCount, {}));

  return (
    <View className="mr-4 flex-row items-center gap-4">
      <Link href="/inbox" asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={
            badge === undefined ? m["shell.inbox"]() : m["shell.inboxUnread"]({ count: badge })
          }
          hitSlop={8}
        >
          <Bell size={20} color={colors["--foreground"]} aria-hidden />
          {badge !== undefined && (
            <Text
              testID="inbox-badge"
              className="absolute -top-1 -right-2 min-w-4 rounded-full bg-primary px-1 text-center font-sans text-caption font-regular text-primary-foreground"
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
