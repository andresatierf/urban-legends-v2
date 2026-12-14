import { Link, useLocation } from "@tanstack/react-router";
import { type Grants, type SectionKey, sectionVisible } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Menu } from "lucide-react";
import { type ReactNode, useState } from "react";
import { LanguageToggle } from "~/components/LanguageToggle";
import { FullPageStatus, Provisioning, SignOutDeleted } from "~/components/session";
import { Button } from "~/components/ui/button";
import { Drawer } from "~/components/ui/drawer";
import { UserIdentity } from "~/components/UserIdentity";
import { sectionHref } from "~/lib/sections";
import { useSession } from "~/lib/session";
import { cn } from "~/lib/utils";
import {
  InboxBell,
  RailContent,
  type ShellCompetition,
  type ShellUser,
  SignInLink,
} from "./RailContent";
import { Switcher } from "./Switcher";
import { focusRing } from "~/lib/focusRing";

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
  // The drawer is open on the page it was opened on, so following a link inside it closes it.
  const [drawerAt, setDrawerAt] = useState<string | null>(null);
  const drawerOpen = drawerAt === pathname;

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
  const openDrawer = () => setDrawerAt(pathname);

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      <SkipLink />
      <aside
        aria-label={m["shell.sidebar"]()}
        className="hidden w-60 shrink-0 flex-col border-r border-border bg-background lg:flex"
      >
        <RailContent {...rail} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Wraps rather than scrolls sideways at 320px and with PT copy; the switcher takes the slack. */}
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border bg-background px-2 py-1 lg:hidden">
          <Button
            variant="ghost"
            size="sm"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            onClick={openDrawer}
          >
            <Menu aria-hidden="true" />
            {m["shell.menu"]()}
          </Button>
          <Switcher competition={competition} compact />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {user === undefined ? (
              <>
                <LanguageToggle />
                <SignInLink />
              </>
            ) : (
              <>
                <InboxBell />
                <Link to="/profile" className={cn("rounded-full", focusRing)}>
                  <UserIdentity user={user} showName={false} size="large" />
                </Link>
              </>
            )}
          </div>
        </header>

        <main id={MAIN_ID} tabIndex={-1} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {children}
        </main>

        {competition !== undefined && grants !== undefined && (
          <BottomTabs
            competition={competition}
            grants={grants}
            onMore={openDrawer}
            drawerOpen={drawerOpen}
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onOpenChange={(open) => setDrawerAt(open ? pathname : null)}
        title={m["shell.sidebar"]()}
        // Left by following one of its links: the route change focuses the new h1.
        returnFocus={drawerAt === null || drawerAt === pathname}
      >
        <RailContent {...rail} />
      </Drawer>
    </div>
  );
}

const MAIN_ID = "main";

// docs/design/accessibility-web.md#skip-link-and-shell-order: the first Tab stop, shown only
// while focused. It focuses `main` itself rather than following the fragment, so the URL
// (and the router) never see `#main`.
function SkipLink() {
  return (
    <a
      href={`#${MAIN_ID}`}
      onClick={(event) => {
        event.preventDefault();
        document.getElementById(MAIN_ID)?.focus();
      }}
      className={cn(
        "sr-only rounded-sm bg-secondary text-body font-semibold text-secondary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2",
        focusRing,
      )}
    >
      {m["shell.skipToContent"]()}
    </a>
  );
}

// The four sections a phone gets as tabs: a Player's (Overview, Entries,
// Standings, My team), else the public ones. Everything else, Missions and the
// role sections included, lives in the drawer.
function BottomTabs({
  competition,
  grants,
  onMore,
  drawerOpen,
}: {
  competition: ShellCompetition;
  grants: Grants;
  onMore: () => void;
  drawerOpen: boolean;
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
          tab("standings", m["section.standings"]()),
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

  // docs/design/components.md#shell: labels only, equal widths, at least 48px; PT labels wrap.
  // The active tab is semibold with a top indicator as well as its tint.
  const cell = cn(
    "flex min-h-12 min-w-0 items-center justify-center border-t-2 border-transparent px-1 py-1 text-center text-caption break-words text-muted-foreground hover:text-foreground aria-expanded:font-semibold aria-expanded:text-foreground data-[status=active]:border-primary data-[status=active]:font-semibold data-[status=active]:text-foreground",
    focusRing,
  );

  return (
    <nav
      aria-label={m["shell.tabs"]()}
      className="grid grid-cols-5 border-t border-border bg-background lg:hidden"
    >
      {tabs.map(({ to, label, exact }) => (
        <Link key={to} to={to} activeOptions={{ exact }} className={cell}>
          {label}
        </Link>
      ))}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={drawerOpen}
        onClick={onMore}
        className={cell}
      >
        {m["shell.more"]()}
      </button>
    </nav>
  );
}
