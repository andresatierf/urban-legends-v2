import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { notificationText } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRef, useState } from "react";
import { Shell } from "~/components/shell/Shell";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { formatRelative } from "~/lib/datetime";
import { notificationRoute } from "~/lib/notificationRoute";
import { toastRefusal } from "~/lib/refusal";
import { useSession } from "~/lib/session";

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
  const result = useQuery(api.notifications.list, { limit });
  // New args make the query undefined until they load: the last page stays up meanwhile.
  const last = useRef<Page | undefined>(undefined);
  if (result !== undefined) last.current = result;
  const page = result ?? last.current;
  const markAllRead = useMutation(api.notifications.markAllRead);

  // The signed-in gate renders this route for a signed-in session only.
  if (session.state !== "signedIn") return null;
  const { timezone } = session.viewer.user;

  return (
    <Shell>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["shell.inbox"]()}</h1>
          {page !== undefined && page.items.length > 0 && (
            <Button variant="outline" onClick={() => void markAllRead().catch(toastRefusal)}>
              {m["inbox.markAllRead"]()}
            </Button>
          )}
        </div>
        {page === undefined ? (
          <LoadingView />
        ) : page.items.length === 0 ? (
          <EmptyState title={m["inbox.emptyTitle"]()} body={m["inbox.emptyBody"]()} />
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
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

// Opening an item marks it read first; a refused mark still opens it.
function InboxItem({ item, timeZone }: { item: Item; timeZone: string | undefined }) {
  const navigate = useNavigate();
  const markRead = useMutation(api.notifications.markRead);
  const { title, body } = notificationText(item.event, item.names, { locale: getLocale() });
  const unread = item.readAt === undefined;

  const open = async () => {
    try {
      await markRead({ notificationId: item._id });
    } catch (error) {
      toastRefusal(error);
    }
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
          <span className={unread ? "font-semibold" : "font-medium"}>{title}</span>
          <span className="text-sm text-muted-foreground">{body}</span>
          <span className="flex gap-2 text-xs text-muted-foreground">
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
