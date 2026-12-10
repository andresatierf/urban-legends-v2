import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Shell } from "~/components/shell/Shell";
import { Forbidden, LoadingView } from "~/components/states";
import { Checkbox } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { UserIdentity } from "~/components/UserIdentity";
import { useSession } from "~/lib/session";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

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

// listUsers refuses a non-Admin, so it is only asked once the gate above has
// passed. The search box stays mounted while each new query loads, or it would
// lose focus on every keystroke. The checkboxes read the live list, so a refused
// write snaps them back by itself, and its refusal is an alert at the top.
function UsersAdmin({ viewerId }: { viewerId: Id<"users"> }) {
  const [query, setQuery] = useState("");
  const users = useQuery(api.systemRoles.listUsers, query.trim() === "" ? {} : { query });
  const grant = useMutation(api.systemRoles.grant);
  const revoke = useMutation(api.systemRoles.revoke);
  const { refused, refuse, clear } = useRefusal();

  const toggle = (userId: Id<"users">, role: SystemRole, on: boolean) => {
    clear();
    (on ? grant : revoke)({ userId, role }).catch(refuse);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-heading font-semibold tracking-tight">{m["page.adminUsers"]()}</h1>
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <Field label={m["users.search"]()}>
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-sm"
        />
      </Field>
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
                      <Checkbox
                        key={role}
                        checked={user.systemRoles.includes(role)}
                        onCheckedChange={(on) => toggle(user.userId, role, on)}
                        {...(locked && { disabledReason: m["adminUsers.ownAdminLocked"]() })}
                      >
                        {label()}
                      </Checkbox>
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
