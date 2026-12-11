import { Menu } from "@base-ui/react/menu";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { ChevronDown } from "lucide-react";
import { competitionGroups } from "~/lib/competitionGroups";
import type { ScopedCompetition } from "~/lib/competitionScope";
import { rowGrants, switchTarget } from "~/lib/sections";
import { MenuGroupLabel, MenuItem, MenuPopup, MenuSeparator } from "~/components/ui/menu";
import { cn } from "~/lib/utils";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";
import { focusRing } from "~/lib/focusRing";

type Props = {
  /** The Competition the page is in; absent outside one. */
  competition?: Pick<ScopedCompetition, "_id" | "name" | "status"> | undefined;
  /** The phone header's variant: name and chevron, no badge. */
  compact?: boolean;
};

/**
 * The Competition switcher. Picking one keeps the current section when the
 * caller may see it there (`switchTarget`); "All competitions" opens the home.
 */
export function Switcher({ competition, compact = false }: Props) {
  const list = useQuery(api.competitions.listForViewer);
  const pathname = useLocation({ select: (location) => location.pathname });
  const navigate = useNavigate();
  const groups = list === undefined ? [] : competitionGroups(list.competitions);
  const current = competition?.name ?? m["shell.allCompetitions"]();

  return (
    <Menu.Root>
      {/* Named by its own text, with a screen-reader prefix, so the name holds everything on
          screen: "Switch competition, current: Urban Legends 2026 Active". */}
      <Menu.Trigger
        className={cn(
          "flex min-h-(--row-height) min-w-0 items-center gap-2 rounded-sm px-3 text-left text-body font-semibold hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
          focusRing,
          compact ? "min-w-24 flex-1" : "w-full",
        )}
      >
        <span className="sr-only">{m["shell.switcherCurrent"]()} </span>
        {/* The phone header truncates the name; the rail wraps it in full. */}
        <span className={compact ? "truncate" : "min-w-0 break-words"}>{current}</span>
        {competition !== undefined && !compact && (
          <Badge {...statusBadge("competition", competition.status)} />
        )}
        <ChevronDown aria-hidden="true" className="ml-auto size-4 shrink-0 text-muted-foreground" />
      </Menu.Trigger>
      <MenuPopup label={m["shell.switchCompetition"]()}>
        {groups.map((group) => (
          <Menu.Group key={group.key}>
            <MenuGroupLabel>{group.label}</MenuGroupLabel>
            {group.rows.map((row) => (
              <MenuItem
                key={row._id}
                onClick={() =>
                  void navigate({
                    to: switchTarget(pathname, {
                      _id: row._id,
                      status: row.status,
                      grants: rowGrants(row, list?.systemRoles ?? []),
                    }),
                  })
                }
              >
                {row.name}
              </MenuItem>
            ))}
          </Menu.Group>
        ))}
        {groups.length > 0 && <MenuSeparator />}
        <MenuItem onClick={() => void navigate({ to: "/", search: { all: true } })}>
          {m["shell.allCompetitions"]()}
        </MenuItem>
      </MenuPopup>
    </Menu.Root>
  );
}
