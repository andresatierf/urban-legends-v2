import { Link, useLocation } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Grants, SectionKey } from "@urban-legends/domain";
import { sectionVisible } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Bell } from "lucide-react";
import type { ComponentProps } from "react";
import { LanguageToggle } from "~/components/LanguageToggle";
import { UserIdentity } from "~/components/UserIdentity";
import type { ScopedCompetition } from "~/lib/competitionScope";
import { sectionFromPath, sectionHref } from "~/lib/sections";
import { Switcher } from "./Switcher";

export type ShellCompetition = Pick<ScopedCompetition, "_id" | "name" | "status">;

export type ShellUser = ComponentProps<typeof UserIdentity>["user"];

type Props = {
  competition?: ShellCompetition | undefined;
  grants?: Grants | undefined;
  /** The signed-in User, or absent when signed out. */
  user?: ShellUser | undefined;
};

/** The rail: switcher, section groups and footer. The desktop aside and the phone drawer both render it. */
export function RailContent({ competition, grants, user }: Props) {
  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <Switcher competition={competition} />
      {competition !== undefined && grants !== undefined && (
        <Sections competition={competition} grants={grants} />
      )}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-sidebar-border pt-3">
        {user === undefined ? (
          <>
            <SignInLink />
            <LanguageToggle />
          </>
        ) : (
          <>
            <Link
              to="/profile"
              className="min-w-0 rounded-md px-2 py-1.5 text-sm hover:bg-sidebar-accent"
            >
              <UserIdentity user={user} />
            </Link>
            <InboxBell />
          </>
        )}
      </div>
    </div>
  );
}

const linkClass =
  "block rounded-md px-2 py-1.5 text-sm hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:font-medium";

function SectionLink({ to, label, exact = false }: { to: string; label: string; exact?: boolean }) {
  return (
    <li>
      <Link to={to} activeOptions={{ exact }} className={linkClass}>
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

  return (
    <nav aria-label={m["shell.sections"]()} className="flex flex-col gap-4 overflow-y-auto">
      <ul className="flex flex-col gap-0.5">
        <SectionLink to={href("overview")} label={m["section.overview"]()} exact />
        <SectionLink to={href("standings")} label={m["section.standings"]()} />
        <SectionLink to={href("teams")} label={m["section.teams"]()} />
        <SectionLink to={href("missions")} label={m["section.missions"]()} />
      </ul>

      {visible("entries") && (
        <div className="flex flex-col gap-0.5">
          <p className="px-2 text-xs font-medium text-muted-foreground">
            {m["section.yourTeam"]()}
          </p>
          <ul className="flex flex-col gap-0.5">
            {teamId !== undefined && (
              <SectionLink to={`${href("teams")}/${teamId}`} label={m["section.myTeam"]()} />
            )}
            <SectionLink to={href("entries")} label={m["section.entries"]()} />
          </ul>
        </div>
      )}

      {visible("review") && (
        <ul className="flex flex-col gap-0.5">
          <SectionLink to={href("review")} label={m["section.review"]()} />
          {current.startsWith("review") && (
            <li>
              <ul className="ml-3 flex flex-col gap-0.5 border-l border-sidebar-border pl-2">
                <SectionLink to={href("review/entries")} label={m["section.reviewEntries"]()} />
                <SectionLink to={href("review/claims")} label={m["section.reviewClaims"]()} />
              </ul>
            </li>
          )}
        </ul>
      )}

      {visible("manage") && (
        <ul className="flex flex-col gap-0.5">
          <SectionLink to={href("manage")} label={m["section.manage"]()} />
          {current.startsWith("manage") && (
            <li>
              <ul className="ml-3 flex flex-col gap-0.5 border-l border-sidebar-border pl-2">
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
    <Link
      to="/sign-in"
      className="rounded-md px-2 py-1.5 text-sm font-medium hover:bg-sidebar-accent"
    >
      {m["shell.signIn"]()}
    </Link>
  );
}

// Rendered signed in only, so the count's `requireUser` never refuses here.
export function InboxBell() {
  const unread = useQuery(api.notifications.unreadCount);
  const count = unread?.count ?? 0;
  const badge = count === 0 ? null : count > 99 ? "99+" : String(count);

  return (
    <Link
      to="/inbox"
      aria-label={badge === null ? m["shell.inbox"]() : m["shell.inboxUnread"]({ count: badge })}
      className="relative rounded-md p-1.5 hover:bg-sidebar-accent"
    >
      <Bell aria-hidden="true" className="size-4" />
      {badge !== null && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] leading-4 font-medium text-primary-foreground"
        >
          {badge}
        </span>
      )}
    </Link>
  );
}
