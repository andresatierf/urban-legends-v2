import { api } from "@urban-legends/backend/api";
import { notificationText } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type Ref, useState } from "react";
import { ScrollView, View } from "react-native";
import { announce } from "../../a11y/announce";
import { Button } from "../../components/Button";
import { useHeldPage } from "../../components/heldPage";
import { InlineAlert, useInlineRefusal } from "../../components/InlineAlert";
import { ListEmpty, ListRow, RowList, RowMeta } from "../../components/ListRow";
import { Loading } from "../../components/Loading";
import { ShowMore, useShownRows } from "../../components/ShowMore";
import { useMutation } from "../../lib/calls";
import { notificationHref } from "../../notifications/href";
import { relativeTime } from "../../notifications/relativeTime";
import { useNotificationNavigation } from "../../notifications/useNotificationNavigation";
import { useSession } from "../../session/session";

type Page = FunctionReturnType<typeof api.notifications.list>;
type Item = Page["items"][number];

const PAGE_SIZE = 20;

// Every Competition's notifications, newest first, flat (docs/design/screens.md#lists).
// A ScrollView rather than a FlatList: the page is bounded, and FlatList's
// windowing renders only the first ten rows under jest.
export default function Inbox() {
  const session = useSession();
  const [limit, setLimit] = useState(PAGE_SIZE);
  // Relative times are read against when the Inbox opened.
  const [now] = useState(Date.now);
  const page = useHeldPage(useQuery(api.notifications.list, { limit }));
  const rows = useShownRows(page, (loaded) => loaded.items);
  const navigate = useNotificationNavigation();
  const markRead = useMutation(api.notifications.markRead);

  // The (app) gate renders this only for a signed-in User.
  if (session.state !== "signedIn" || page === undefined) return <Loading />;

  const { timezone } = session.viewer.user;

  // A tap always lands, as a push tap does: it never waits for markRead, which stays pending while offline.
  const open = (item: Item) => {
    markRead({ notificationId: item._id }).catch(() => {});
    navigate(notificationHref({ ...item.event, competitionId: item.competitionId }));
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-4 p-4">
      {page.items.length === 0 ? (
        <ListEmpty sentence={m["inbox.none"]()} />
      ) : (
        <>
          <MarkAllRead />
          <RowList>
            {page.items.map((item, index) => (
              <InboxRow
                key={item._id}
                ref={rows.rowRef(index)}
                item={item}
                when={relativeTime(item._creationTime, now, timezone)}
                onPress={() => open(item)}
              />
            ))}
          </RowList>
          <ShowMore
            rows={rows}
            hasMore={page.hasMore}
            label={m["list.showMore"]()}
            onPress={() => setLimit((current) => current + PAGE_SIZE)}
          />
        </>
      )}
    </ScrollView>
  );
}

// A one-click action: its refusal shows above the list and takes focus; its success is announced.
function MarkAllRead() {
  const markAllRead = useMutation(api.notifications.markAllRead);
  const { message, pending, run } = useInlineRefusal();

  const markAll = async () => {
    if (await run(() => markAllRead({}))) announce(m["inbox.allMarkedRead"]());
  };

  return (
    <>
      <InlineAlert message={message} />
      <Button
        label={m["inbox.markAllRead"]()}
        variant="outline"
        pending={pending}
        onPress={() => void markAll()}
      />
    </>
  );
}

// One notification: its title and text, its Competition and when, and a dot while unread.
function InboxRow({
  item,
  when,
  onPress,
  ref,
}: {
  item: Item;
  when: string;
  onPress: () => void;
  ref?: Ref<View | null>;
}) {
  const { title, body } = notificationText(item.event, item.names, { locale: getLocale() });
  const unread = item.readAt === undefined;
  const context = [item.names.competition, when].filter((part) => part !== undefined);
  const label = [title, body, ...context, unread ? m["inbox.unread"]() : undefined]
    .filter((part) => part !== undefined)
    .join(", ");

  return (
    <ListRow
      ref={ref}
      onPress={onPress}
      label={label}
      title={title}
      meta={
        <>
          <RowMeta>{body}</RowMeta>
          <RowMeta>{context.join(" · ")}</RowMeta>
        </>
      }
      trailing={unread ? <UnreadDot /> : undefined}
    />
  );
}

function UnreadDot() {
  return <View aria-hidden className="mt-1.5 size-2.5 rounded-full bg-primary" />;
}
