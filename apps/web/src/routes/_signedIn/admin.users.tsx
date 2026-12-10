import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { useId, useState } from "react";
import { Refusal, useRefusal } from "~/components/Refusal";
import { Shell } from "~/components/shell/Shell";
import { Forbidden, LoadingView } from "~/components/states";
import { UserIdentity } from "~/components/UserIdentity";
import { useSession } from "~/lib/session";

export const Route = createFileRoute("/_signedIn/admin/users")({
  component: AdminUsers,
});

// Outside any Competition, so the viewer's grants hold their System roles only.
function AdminUsers() {
  const session = useSession();
  const allowed = session.state === "signedIn" && can(session.viewer.grants, "grantSystemRole");
  return (
    <Shell>{allowed ? <UsersAdmin viewerId={session.viewer.user._id} /> : <Forbidden />}</Shell>
  );
}

type SystemRole = Doc<"systemRoles">["role"];

const ROLES: { role: SystemRole; label: () => string }[] = [
  { role: "organizer", label: m["role.organizer"] },
  { role: "admin", label: m["role.admin"] },
];

const input =
  "h-9 w-full max-w-sm rounded-sm border border-input bg-transparent px-3 text-body outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

// listUsers refuses a non-Admin, so it is only asked once the gate above has
// passed. The search box stays mounted while each new query loads, or it would
// lose focus on every keystroke. The checkboxes read the live list, so a refused
// write snaps them back by itself, and its refusal is an alert at the top.
function UsersAdmin({ viewerId }: { viewerId: Id<"users"> }) {
  const [query, setQuery] = useState("");
  const users = useQuery(api.systemRoles.listUsers, query.trim() === "" ? {} : { query });
  const grant = useMutation(api.systemRoles.grant);
  const revoke = useMutation(api.systemRoles.revoke);
  const searchId = useId();
  const { refused, refuse, clear } = useRefusal();

  const toggle = (userId: Id<"users">, role: SystemRole, on: boolean) => {
    clear();
    (on ? grant : revoke)({ userId, role }).catch(refuse);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-heading font-semibold tracking-tight">{m["page.adminUsers"]()}</h1>
      <Refusal refused={refused} />
      <div className="flex flex-col gap-2">
        <label htmlFor={searchId} className="text-body font-semibold">
          {m["users.search"]()}
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={input}
        />
      </div>
      {users === undefined ? (
        <LoadingView />
      ) : (
        <>
          {users.length === 0 && (
            <p className="text-body text-muted-foreground">{m["users.noMatches"]()}</p>
          )}
          <ul aria-label={m["adminUsers.list"]()} className="flex flex-col gap-2">
            {users.map((user) => (
              <li
                key={user.userId}
                role="group"
                aria-label={user.displayName}
                className="flex flex-wrap items-center justify-between gap-3 rounded-sm p-3 ring-1 ring-foreground/10"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <UserIdentity user={user} />
                  {user.email !== undefined && (
                    <p className="truncate text-body text-muted-foreground">{user.email}</p>
                  )}
                </div>
                <div className="flex gap-4">
                  {ROLES.map(({ role, label }) => {
                    // An Admin may not revoke their own Admin role; the server refuses it too.
                    const locked = role === "admin" && user.userId === viewerId;
                    return (
                      <label
                        key={role}
                        title={locked ? m["adminUsers.ownAdminLocked"]() : undefined}
                        className="flex items-center gap-2 text-body"
                      >
                        <input
                          type="checkbox"
                          checked={user.systemRoles.includes(role)}
                          disabled={locked}
                          onChange={(event) => toggle(user.userId, role, event.target.checked)}
                          className="accent-primary"
                        />
                        {label()}
                      </label>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
