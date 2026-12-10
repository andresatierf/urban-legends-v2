import { Menu } from "@base-ui/react/menu";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { ChevronDown } from "lucide-react";
import { competitionGroups } from "~/lib/competitionGroups";
import type { ScopedCompetition } from "~/lib/competitionScope";
import { rowGrants, switchTarget } from "~/lib/sections";
import { cn } from "~/lib/utils";
import { Badge } from "~/components/ui/badge";
import { statusBadge } from "~/lib/statusBadge";

type Props = {
  /** The Competition the page is in; absent outside one. */
  competition?: Pick<ScopedCompetition, "_id" | "name" | "status"> | undefined;
  /** The phone header's variant: name and chevron, no badge. */
  compact?: boolean;
};

const item =
  "flex cursor-default items-center rounded-sm px-2 py-1.5 text-body outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground";

/**
 * The Competition switcher. Picking one keeps the current section when the
 * caller may see it there (`switchTarget`); "All competitions" opens the home.
 */
export function Switcher({ competition, compact = false }: Props) {
  const list = useQuery(api.competitions.listForViewer);
  const pathname = useLocation({ select: (location) => location.pathname });
  const navigate = useNavigate();
  const groups = list === undefined ? [] : competitionGroups(list.competitions);

  return (
    <Menu.Root>
      <Menu.Trigger
        className={cn(
          "flex min-w-0 items-center gap-2 rounded-sm px-2 py-1.5 text-left text-body font-semibold hover:bg-accent aria-expanded:bg-accent",
          !compact && "w-full",
        )}
      >
        <span className="truncate">{competition?.name ?? m["shell.allCompetitions"]()}</span>
        {competition !== undefined && !compact && (
          <Badge {...statusBadge("competition", competition.status)} />
        )}
        <ChevronDown aria-hidden="true" className="ml-auto size-4 shrink-0 text-muted-foreground" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="start" className="z-50">
          <Menu.Popup
            aria-label={m["shell.switchCompetition"]()}
            className="min-w-56 rounded-sm bg-popover p-1 text-popover-foreground shadow-elevation ring-1 ring-foreground/10"
          >
            {groups.map((group) => (
              <Menu.Group key={group.key}>
                <Menu.GroupLabel className="px-2 py-1 text-caption text-muted-foreground">
                  {group.label}
                </Menu.GroupLabel>
                {group.rows.map((row) => (
                  <Menu.Item
                    key={row._id}
                    className={item}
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
                  </Menu.Item>
                ))}
              </Menu.Group>
            ))}
            {groups.length > 0 && <Menu.Separator className="my-1 h-px bg-border" />}
            <Menu.Item
              className={item}
              onClick={() => void navigate({ to: "/", search: { all: true } })}
            >
              {m["shell.allCompetitions"]()}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
