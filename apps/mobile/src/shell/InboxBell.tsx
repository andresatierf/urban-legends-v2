import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Link } from "expo-router";
import { Bell } from "lucide-react-native";
import { Pressable, Text } from "react-native";
import { unreadBadge } from "../notifications/badge";
import { useThemeColors } from "../theme/colors";

// The header badge may cap its scale, paired with the Large Content Viewer
// (docs/design/accessibility-mobile.md#largest-font-scale).
const BADGE_SCALE_CAP = 1.5;

/**
 * The Inbox bell (docs/design/components.md#shell): one `link` stop named with the
 * unread count, the lucide Bell and a caption-size count the screen reader skips,
 * since the name already says it. 20pt icon, 36pt box, reaching 48pt with hitSlop.
 */
export function InboxBell() {
  const colors = useThemeColors();
  const badge = unreadBadge(useQuery(api.notifications.unreadCount, {}));
  const name = badge === undefined ? m["shell.inbox"]() : m["shell.inboxUnread"]({ count: badge });

  return (
    <Link href="/inbox" asChild>
      <Pressable
        role="link"
        aria-label={name}
        accessibilityShowsLargeContentViewer
        accessibilityLargeContentTitle={name}
        hitSlop={6}
        className="size-9 items-center justify-center"
      >
        <Bell size={20} color={colors["--foreground"]} aria-hidden />
        {badge !== undefined && (
          <Text
            aria-hidden
            maxFontSizeMultiplier={BADGE_SCALE_CAP}
            className="absolute -top-1 -right-1 min-w-5 rounded-full bg-primary px-1 text-center font-sans text-caption font-semibold text-primary-foreground tabular-nums"
          >
            {badge}
          </Text>
        )}
      </Pressable>
    </Link>
  );
}
