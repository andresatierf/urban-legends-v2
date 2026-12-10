import { Dialog } from "@base-ui/react/dialog";
import { Link, useLocation } from "@tanstack/react-router";
import { type Grants, type SectionKey, sectionVisible } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Ellipsis, Menu } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { LanguageToggle } from "~/components/LanguageToggle";
import { FullPageStatus, Provisioning, SignOutDeleted } from "~/components/session";
import { UserIdentity } from "~/components/UserIdentity";
import { sectionHref } from "~/lib/sections";
import { useSession } from "~/lib/session";
import {
  InboxBell,
  RailContent,
  type ShellCompetition,
  type ShellUser,
  SignInLink,
} from "./RailContent";
import { Switcher } from "./Switcher";

type Props = {
  /** The Competition the page is in; absent outside one, where no sections show. */
  competition?: ShellCompetition | undefined;
  /** The caller's grants in `competition`. */
  grants?: Grants | undefined;
  children: ReactNode;
};

/**
 * The app frame (docs/layouts/web.md section 4): the rail from `lg` up; below it
 * a header, a bottom tab bar and the rail as a left drawer. Each shell route
 * renders it itself, so `/` can decide to redirect before any frame paints.
 * Session states with no User render full-page, as the signed-in gate does.
 */
export function Shell({ competition, grants, children }: Props) {
  const session = useSession();
  const pathname = useLocation({ select: (location) => location.pathname });
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Following a link inside the drawer closes it.
  useEffect(() => setDrawerOpen(false), [pathname]);

  switch (session.state) {
    case "loading":
      return <FullPageStatus>{m["common.loading"]()}</FullPageStatus>;
    case "provisioning":
      return <Provisioning />;
    case "deleted":
      return <SignOutDeleted />;
  }

  const user: ShellUser | undefined =
    session.state === "signedIn" ? session.viewer.user : undefined;
  const rail = { competition, grants, user };
  const openDrawer = () => setDrawerOpen(true);

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      <aside
        aria-label={m["shell.sidebar"]()}
        className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex"
      >
        <RailContent {...rail} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-1 border-b border-sidebar-border bg-sidebar px-2 py-1.5 text-sidebar-foreground lg:hidden">
          <button
            type="button"
            aria-label={m["shell.menu"]()}
            onClick={openDrawer}
            className="rounded-md p-1.5 hover:bg-sidebar-accent"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
          <Switcher competition={competition} compact />
          <div className="ml-auto flex items-center gap-1">
            {user === undefined ? (
              <>
                <LanguageToggle />
                <SignInLink />
              </>
            ) : (
              <>
                <InboxBell />
                <Link to="/profile" className="rounded-md p-1 hover:bg-sidebar-accent">
                  <UserIdentity user={user} showName={false} />
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>

        {competition !== undefined && grants !== undefined && (
          <BottomTabs competition={competition} grants={grants} onMore={openDrawer} />
        )}
      </div>

      <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 lg:hidden" />
          <Dialog.Popup className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-sidebar text-sidebar-foreground shadow-lg outline-none lg:hidden">
            <Dialog.Title className="sr-only">{m["shell.sidebar"]()}</Dialog.Title>
            <RailContent {...rail} />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

// The first four sections a phone gets as tabs: a Player's own, else the
// public ones. Role sections live in the drawer only.
function BottomTabs({
  competition,
  grants,
  onMore,
}: {
  competition: ShellCompetition;
  grants: Grants;
  onMore: () => void;
}) {
  const id = competition._id;
  const teamId = grants.teamMember?.teamId;
  const tab = (key: SectionKey, label: string) => ({
    to: sectionHref(id, key),
    label,
    exact: key === "overview",
  });

  const tabs =
    sectionVisible("entries", grants, competition.status) && teamId !== undefined
      ? [
          tab("overview", m["section.overview"]()),
          tab("entries", m["section.entries"]()),
          tab("missions", m["section.missions"]()),
          {
            to: `${sectionHref(id, "teams")}/${teamId}`,
            label: m["section.myTeam"](),
            exact: false,
          },
        ]
      : [
          tab("overview", m["section.overview"]()),
          tab("standings", m["section.standings"]()),
          tab("teams", m["section.teams"]()),
          tab("missions", m["section.missions"]()),
        ];

  const cell =
    "flex flex-col items-center justify-center px-1 py-2 text-xs text-muted-foreground data-[status=active]:font-medium data-[status=active]:text-foreground";

  return (
    <nav
      aria-label={m["shell.tabs"]()}
      className="grid grid-cols-5 border-t border-sidebar-border bg-sidebar lg:hidden"
    >
      {tabs.map(({ to, label, exact }) => (
        <Link key={to} to={to} activeOptions={{ exact }} className={cell}>
          {label}
        </Link>
      ))}
      <button type="button" onClick={onMore} className={cell}>
        <Ellipsis aria-hidden="true" className="size-4" />
        {m["shell.more"]()}
      </button>
    </nav>
  );
}
