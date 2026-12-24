import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import { can } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useState } from "react";
import { Shell } from "~/components/shell/Shell";
import { ListRow, RowList } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { EmptyState, Forbidden, LoadingView } from "~/components/states";
import { Checkbox } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { UserIdentity } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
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
    <Shell>
      {allowed ? (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
          <PageHeader title={m["page.adminUsers"]()} />
          <UsersAdmin viewerId={session.viewer.user._id} />
        </div>
      ) : (
        <Forbidden />
      )}
    </Shell>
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
    <>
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
      ) : users.length === 0 ? (
        <EmptyState sentence={m["users.noMatches"]()} />
      ) : (
        <RowList label={m["adminUsers.list"]()}>
          {users.map((user) => (
            <ListRow
              key={user.userId}
              title={<UserIdentity user={user} />}
              meta={user.email !== undefined && <span className="break-all">{user.email}</span>}
              actions={
                // Each row's checkboxes are a group named by its User, so "Admin" reads with whose.
                <fieldset aria-label={user.displayName} className="flex flex-wrap gap-4">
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
                </fieldset>
              }
            />
          ))}
        </RowList>
      )}
    </>
  );
}
