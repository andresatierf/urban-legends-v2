import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { notificationText } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { PageHeader } from "~/components/PageHeader";
import { Shell } from "~/components/shell/Shell";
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
                variant="outline"
                onClick={() => {
                  clear();
                  markAllRead().catch(refuse);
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
          <EmptyState title={m["inbox.emptyTitle"]()} body={m["inbox.emptyBody"]()} />
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-border rounded-sm border border-border">
              {page.items.map((item) => (
                <InboxItem key={item._id} item={item} timeZone={timezone} />
              ))}
            </ul>
            {page.hasMore && (
              <div>
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
                  {m["inbox.showMore"]()}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Shell>
  );
}

// Opening an item marks it read first; a refused mark still opens it, and the
// item stays unread for the Inbox to show.
function InboxItem({ item, timeZone }: { item: Item; timeZone: string | undefined }) {
  const navigate = useNavigate();
  const markRead = useMutation(api.notifications.markRead);
  const { title, body } = notificationText(item.event, item.names, { locale: getLocale() });
  const unread = item.readAt === undefined;

  const open = async () => {
    await markRead({ notificationId: item._id }).catch(() => undefined);
    await navigate({ to: notificationRoute(item) });
  };

  return (
    <li>
      <button
        type="button"
        onClick={() => void open()}
        className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-accent"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={unread ? "font-semibold" : "font-semibold"}>{title}</span>
          <span className="text-body text-muted-foreground">{body}</span>
          <span className="flex gap-2 text-caption text-muted-foreground">
            {item.competitionId !== undefined && item.names.competition !== undefined && (
              <span>{item.names.competition}</span>
            )}
            <time dateTime={new Date(item._creationTime).toISOString()}>
              {formatRelative(item._creationTime, Date.now(), timeZone)}
            </time>
          </span>
        </span>
        {unread && (
          <span className="mt-2 size-2 shrink-0 rounded-full bg-primary">
            <span className="sr-only">{m["inbox.unread"]()}</span>
          </span>
        )}
      </button>
    </li>
  );
}
