import { api } from "@urban-legends/backend/api";
import { notificationText } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type Ref, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { EmptyState } from "../../components/EmptyState";
import { useHeldPage } from "../../components/heldPage";
import { InlineRefusal, useInlineRefusal } from "../../components/InlineRefusal";
import { LoadingView } from "../../components/LoadingView";
import { ShowMore, useShownRows } from "../../components/ShowMore";
import { notificationHref } from "../../notifications/href";
import { relativeTime } from "../../notifications/relativeTime";
import { useNotificationNavigation } from "../../notifications/useNotificationNavigation";
import { useSession } from "../../session/session";

type Page = FunctionReturnType<typeof api.notifications.list>;
type Item = Page["items"][number];

const PAGE_SIZE = 20;

// Every Competition's notifications, newest first. A ScrollView rather than a
// FlatList: the page is bounded, and FlatList's windowing renders only the first
// ten rows under jest.
export default function Inbox() {
  const session = useSession();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const page = useHeldPage(useQuery(api.notifications.list, { limit }));
  const rows = useShownRows(page, (loaded) => loaded.items);

  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);
  const { message, pending, run } = useInlineRefusal();
  const navigate = useNotificationNavigation();

  // The (app) gate renders this only for a signed-in User.
  if (session.state !== "signedIn" || page === undefined) return <LoadingView />;
  if (page.items.length === 0)
    return <EmptyState title={m["inbox.emptyTitle"]()} body={m["inbox.emptyBody"]()} />;

  const { timezone } = session.viewer.user;
  const now = Date.now();

  // A refused markRead still navigates, as a push tap does: a tap always lands.
  const open = async (item: Item) => {
    await markRead({ notificationId: item._id }).catch(() => {});
    navigate(notificationHref({ ...item.event, competitionId: item.competitionId }));
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-3 p-6">
      <View className="items-end gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: pending }}
          disabled={pending}
          onPress={() => void run(() => markAllRead({}))}
          hitSlop={8}
        >
          <Text className="font-sans font-semibold text-primary">{m["inbox.markAllRead"]()}</Text>
        </Pressable>
        <InlineRefusal message={message} />
      </View>
      {page.items.map((item, index) => (
        <InboxRow
          key={item._id}
          ref={rows.rowRef(index)}
          item={item}
          now={now}
          timezone={timezone}
          onPress={() => void open(item)}
        />
      ))}
      <ShowMore
        rows={rows}
        hasMore={page.hasMore}
        label={m["inbox.showMore"]()}
        onPress={() => setLimit((current) => current + PAGE_SIZE)}
      />
    </ScrollView>
  );
}

function InboxRow({
  item,
  now,
  timezone,
  onPress,
  ref,
}: {
  item: Item;
  now: number;
  timezone: string | undefined;
  onPress: () => void;
  ref?: Ref<View>;
}) {
  const { title, body } = notificationText(item.event, item.names, { locale: getLocale() });

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row gap-3 rounded-lg border border-border bg-card p-4"
    >
      <View className="flex-1 gap-1">
        <Text className="font-sans font-semibold text-card-foreground">{title}</Text>
        <Text className="font-sans font-regular text-muted-foreground">{body}</Text>
        <View className="flex-row flex-wrap gap-x-2">
          {item.names.competition !== undefined && (
            <Text className="font-sans text-body font-regular text-muted-foreground">
              {item.names.competition}
            </Text>
          )}
          <Text className="font-sans text-body font-regular text-muted-foreground">
            {relativeTime(item._creationTime, now, timezone)}
          </Text>
        </View>
      </View>
      {item.readAt === undefined && (
        <View
          accessibilityLabel={m["inbox.unread"]()}
          className="mt-1 size-2.5 rounded-full bg-primary"
        />
      )}
    </Pressable>
  );
}
