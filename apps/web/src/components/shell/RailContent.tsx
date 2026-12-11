import { Link, useLocation } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Grants, SectionKey } from "@urban-legends/domain";
import { sectionVisible } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Bell } from "lucide-react";
import type { ComponentProps } from "react";
import { LanguageToggle } from "~/components/LanguageToggle";
import { buttonVariants } from "~/components/ui/button";
import { Tooltip } from "~/components/ui/tooltip";
import { UserIdentity } from "~/components/UserIdentity";
import type { ScopedCompetition } from "~/lib/competitionScope";
import { sectionFromPath, sectionHref } from "~/lib/sections";
import { cn } from "~/lib/utils";
import { Switcher } from "./Switcher";
import { focusRing } from "~/lib/focusRing";

export type ShellCompetition = Pick<ScopedCompetition, "_id" | "name" | "status">;

export type ShellUser = ComponentProps<typeof UserIdentity>["user"];

type Props = {
  competition?: ShellCompetition | undefined;
  grants?: Grants | undefined;
  /** The signed-in User, or absent when signed out. */
  user?: ShellUser | undefined;
};

// docs/design/components.md#shell: a flat row on --background; the current one is
// --accent-tinted and semibold, with `aria-current` from the router.
const railRow = cn(
  "flex min-h-(--row-height) min-w-0 items-center gap-2 rounded-sm px-3 text-body hover:bg-accent hover:text-accent-foreground",
  focusRing,
);
const activeRow =
  "data-[status=active]:bg-accent data-[status=active]:font-semibold data-[status=active]:text-accent-foreground";

/** The rail: switcher, section groups and footer. The desktop aside and the phone drawer both render it. */
export function RailContent({ competition, grants, user }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-3">
      <Switcher competition={competition} />
      {competition !== undefined && grants !== undefined && (
        <Sections competition={competition} grants={grants} />
      )}
      <div className="mt-auto flex flex-col gap-1 border-t border-border pt-3">
        {user === undefined ? (
          <div className="flex items-center justify-between gap-2">
            <SignInLink />
            <LanguageToggle />
          </div>
        ) : (
          <>
            <Link to="/profile" className={railRow}>
              <UserIdentity user={user} />
            </Link>
            <InboxLink />
          </>
        )}
      </div>
    </div>
  );
}

function SectionLink({ to, label, exact = false }: { to: string; label: string; exact?: boolean }) {
  return (
    <li>
      <Link to={to} activeOptions={{ exact }} className={cn(railRow, activeRow)}>
        {label}
      </Link>
    </li>
  );
}

// The groups of docs/layouts/web.md section 4, each only when its section shows.
// Review's and Manage's sub-sections expand while the page is inside that group.
function Sections({ competition, grants }: { competition: ShellCompetition; grants: Grants }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = sectionFromPath(pathname);
  const id = competition._id;
  const visible = (key: SectionKey) => sectionVisible(key, grants, competition.status);
  const href = (key: SectionKey) => sectionHref(id, key);
  const teamId = grants.teamMember?.teamId;
  const list = "flex flex-col gap-1";
  const nested = "ml-3 flex flex-col gap-1 border-l border-border pl-2";

  return (
    <nav aria-label={m["shell.sections"]()} className="flex min-h-0 flex-col gap-4 overflow-y-auto">
      <ul className={list}>
        <SectionLink to={href("overview")} label={m["section.overview"]()} exact />
        <SectionLink to={href("standings")} label={m["section.standings"]()} />
        <SectionLink to={href("teams")} label={m["section.teams"]()} />
        <SectionLink to={href("missions")} label={m["section.missions"]()} />
      </ul>

      {visible("entries") && (
        <div className={list}>
          <p className="px-3 text-caption font-semibold text-muted-foreground">
            {m["section.yourTeam"]()}
          </p>
          <ul className={list}>
            {teamId !== undefined && (
              <SectionLink to={`${href("teams")}/${teamId}`} label={m["section.myTeam"]()} />
            )}
            <SectionLink to={href("entries")} label={m["section.entries"]()} />
          </ul>
        </div>
      )}

      {visible("review") && (
        <ul className={list}>
          <SectionLink to={href("review")} label={m["section.review"]()} />
          {current.startsWith("review") && (
            <li>
              <ul className={nested}>
                <SectionLink to={href("review/entries")} label={m["section.reviewEntries"]()} />
                <SectionLink to={href("review/claims")} label={m["section.reviewClaims"]()} />
              </ul>
            </li>
          )}
        </ul>
      )}

      {visible("manage") && (
        <ul className={list}>
          <SectionLink to={href("manage")} label={m["section.manage"]()} />
          {current.startsWith("manage") && (
            <li>
              <ul className={nested}>
                <SectionLink to={href("manage")} label={m["section.lifecycle"]()} exact />
                <SectionLink
                  to={href("manage/configuration")}
                  label={m["section.configuration"]()}
                />
                <SectionLink to={href("manage/missions")} label={m["section.manageMissions"]()} />
                <SectionLink to={href("manage/roles")} label={m["section.roles"]()} />
                <SectionLink to={href("manage/ledger")} label={m["section.ledger"]()} />
              </ul>
            </li>
          )}
        </ul>
      )}
    </nav>
  );
}

export function SignInLink() {
  return (
    <Link to="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>
      {m["shell.signIn"]()}
    </Link>
  );
}

// The unread count as a caption badge: hidden at zero and while loading, capped at 99+.
// Rendered signed in only, so the count's `requireUser` never refuses here.
function useInbox() {
  const unread = useQuery(api.notifications.unreadCount);
  const count = unread?.count ?? 0;
  const badge = count === 0 ? null : count > 99 ? "99+" : String(count);
  const label = badge === null ? m["shell.inbox"]() : m["shell.inboxUnread"]({ count: badge });
  return { badge, label };
}

function UnreadBadge({ badge, className }: { badge: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "min-w-5 rounded-full bg-primary px-1 text-center text-caption font-semibold text-primary-foreground tabular-nums",
        className,
      )}
    >
      {badge}
    </span>
  );
}

/**
 * The rail footer's Inbox: the bell with its label, and the unread count. Its name is its own
 * text ("Inbox, 5 unread") rather than an `aria-label`, so the visible "Inbox" and count are not
 * read twice and a name never drops the words on screen.
 */
function InboxLink() {
  const { badge, label } = useInbox();
  return (
    <Link to="/inbox" className={cn(railRow, activeRow)}>
      <Bell aria-hidden="true" className="size-4 shrink-0" />
      <span aria-hidden="true">{m["shell.inbox"]()}</span>
      {badge !== null && <UnreadBadge badge={badge} className="ml-auto" />}
      <span className="sr-only">{label}</span>
    </Link>
  );
}

/** The phone header's Inbox: the bell alone, named by its label, with a Tooltip. */
export function InboxBell() {
  const { badge, label } = useInbox();
  return (
    <Tooltip label={label}>
      <Link
        to="/inbox"
        aria-label={label}
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative")}
      >
        <Bell aria-hidden="true" />
        {badge !== null && <UnreadBadge badge={badge} className="absolute -top-1 -right-1" />}
      </Link>
    </Tooltip>
  );
}
