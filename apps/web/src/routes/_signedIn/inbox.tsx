import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { notificationText } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { ListRow, RowList, rowTitleLink } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { ShowMore } from "~/components/ShowMore";
import { Shell } from "~/components/shell/Shell";
import { useMutation } from "~/lib/calls";
import { useHeldPage } from "~/lib/heldPage";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { formatRelative } from "~/lib/datetime";
import { notificationRoute } from "~/lib/notificationRoute";
import { useSession } from "~/lib/session";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

export const Route = createFileRoute("/_signedIn/inbox")({
  component: Inbox,
});

const PAGE = 20;

type Page = FunctionReturnType<typeof api.notifications.list>;
type Item = Page["items"][number];

// Every Competition's Notifications at once (docs/layouts/web.md section 6).
// Show more raises the limit of one reactive query rather than paginating.
function Inbox() {
  const session = useSession();
  const [limit, setLimit] = useState(PAGE);
  const page = useHeldPage(useQuery(api.notifications.list, { limit }), "inbox");
  const markAllRead = useMutation(api.notifications.markAllRead);
  // A refused Mark all read is an alert at the top of the list, which takes focus.
  const { refused, refuse, clear } = useRefusal();
  // Relative times are read against the time the page opened.
  const [now] = useState(Date.now);

  // The signed-in gate renders this route for a signed-in session only.
  if (session.state !== "signedIn") return null;
  const { timezone } = session.viewer.user;

  return (
    <Shell>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
        <PageHeader
          title={m["shell.inbox"]()}
          action={
            page !== undefined &&
            page.items.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => {
                  clear();
                  markAllRead({}).catch(refuse);
                }}
              >
                {m["inbox.markAllRead"]()}
              </Button>
            )
          }
        />
        <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
        {page === undefined ? (
          <LoadingView />
        ) : page.items.length === 0 ? (
          <EmptyState sentence={m["inbox.none"]()} />
        ) : (
          <ShowMore
            shown={page.items.length}
            hasMore={page.hasMore}
            onShowMore={() => setLimit((l) => l + PAGE)}
          >
            <RowList label={m["shell.inbox"]()}>
              {page.items.map((item) => (
                <InboxItem key={item._id} item={item} timeZone={timezone} now={now} />
              ))}
            </RowList>
          </ShowMore>
        )}
      </div>
    </Shell>
  );
}

// docs/design/components.md#patterns: the title is a link, so open-in-new-tab
// works; following it marks the Notification read. A refused mark still opens
// it, and the item stays unread for the Inbox to show.
function InboxItem({
  item,
  timeZone,
  now,
}: {
  item: Item;
  timeZone: string | undefined;
  now: number;
}) {
  const markRead = useMutation(api.notifications.markRead);
  const { title, body } = notificationText(item.event, item.names, { locale: getLocale() });
  const unread = item.readAt === undefined;

  return (
    <ListRow
      title={
        <Link
          to={notificationRoute(item)}
          onClick={() => void markRead({ notificationId: item._id }).catch(() => undefined)}
          className={rowTitleLink}
        >
          {title}
        </Link>
      }
      status={
        unread && <span className="text-caption text-muted-foreground">{m["inbox.unread"]()}</span>
      }
      meta={
        <>
          <span className="basis-full text-body">{body}</span>
          {item.competitionId !== undefined && item.names.competition !== undefined && (
            <span>{item.names.competition}</span>
          )}
          <time dateTime={new Date(item._creationTime).toISOString()}>
            {formatRelative(item._creationTime, now, timeZone)}
          </time>
        </>
      }
    />
  );
}
