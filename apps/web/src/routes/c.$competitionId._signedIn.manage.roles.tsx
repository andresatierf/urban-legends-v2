import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { ListRow, RowList, RowSection } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import { UserIdentity } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
import { useCompetitionScope } from "~/lib/competitionScope";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/roles")({
  component: Roles,
});

type Role = Doc<"competitionRoles">["role"];
type Holder = FunctionReturnType<typeof api.competitionRoles.list>[number];

const ROLE_NAME: Record<Role, () => string> = {
  reviewer: m["role.reviewer"],
  competition_manager: m["role.competitionManager"],
};
const ROLES = Object.keys(ROLE_NAME) as Role[];

// Nothing checks the status: roles stay editable once a Competition has ended.
// Every control reads the live list, so a refused write snaps it back by itself;
// the refusal is an alert at the top of its section, which takes focus.
function Roles() {
  const { competition } = useCompetitionScope();
  const holders = useQuery(api.competitionRoles.list, { competitionId: competition._id });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader title={m["section.roles"]()} />
      <Holders competitionId={competition._id} holders={holders} />
      <AddPerson competitionId={competition._id} holders={holders} />
    </div>
  );
}

function Holders({
  competitionId,
  holders,
}: {
  competitionId: Id<"competitions">;
  holders: Holder[] | undefined;
}) {
  const set = useMutation(api.competitionRoles.set);
  const revoke = useMutation(api.competitionRoles.revoke);
  const { refused, refuse, clear } = useRefusal();
  const write = (written: Promise<unknown>) => {
    clear();
    written.catch(refuse);
  };

  return (
    <RowSection title={m["roles.holders"]()}>
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      {holders === undefined ? (
        <LoadingView />
      ) : holders.length === 0 ? (
        <EmptyState sentence={m["roles.none"]()} />
      ) : (
        <RowList label={m["roles.holders"]()}>
          {holders.map((holder) => (
            <ListRow
              key={holder.userId}
              title={<UserIdentity user={holder} />}
              meta={holder.email !== undefined && <span className="break-all">{holder.email}</span>}
              actions={
                <>
                  <RoleSelect
                    label={m["roles.roleFor"]({ name: holder.displayName })}
                    value={holder.role}
                    onChange={(role) => write(set({ competitionId, userId: holder.userId, role }))}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={m["roles.revokeFrom"]({ name: holder.displayName })}
                    onClick={() => write(revoke({ competitionId, userId: holder.userId }))}
                  >
                    {m["roles.revoke"]()}
                  </Button>
                </>
              }
            />
          ))}
        </RowList>
      )}
    </RowSection>
  );
}

// Holders are left out of the results: their role changes with their own select,
// so Add never silently changes one.
function AddPerson({
  competitionId,
  holders,
}: {
  competitionId: Id<"competitions">;
  holders: Holder[] | undefined;
}) {
  const set = useMutation(api.competitionRoles.set);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<Role>("reviewer");
  const found = useQuery(
    api.competitionRoles.searchUsers,
    query.trim() === "" ? "skip" : { competitionId, query },
  );
  const { refused, refuse, clear } = useRefusal();

  const held = new Set(holders?.map((holder) => holder.userId));
  const results = found?.filter((user) => !held.has(user.userId));

  const add = (userId: Id<"users">) => {
    clear();
    set({ competitionId, userId, role })
      .then(() => setQuery(""))
      .catch(refuse);
  };

  return (
    <RowSection title={m["roles.addPerson"]()}>
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      <div className="flex flex-wrap items-end gap-3">
        <Field label={m["users.search"]()} className="flex-1">
          <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </Field>
        <RoleSelect label={m["roles.grantAs"]()} value={role} onChange={setRole} showLabel />
      </div>
      {results !== undefined && results.length === 0 && (
        <EmptyState sentence={m["users.noMatches"]()} />
      )}
      {results !== undefined && results.length > 0 && (
        <RowList label={m["roles.results"]()}>
          {results.map((user) => (
            <ListRow
              key={user.userId}
              title={<UserIdentity user={user} />}
              meta={user.email !== undefined && <span className="break-all">{user.email}</span>}
              actions={
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={m["roles.addNamed"]({ name: user.displayName })}
                  onClick={() => add(user.userId)}
                >
                  {m["roles.add"]()}
                </Button>
              }
            />
          ))}
        </RowList>
      )}
    </RowSection>
  );
}

function RoleSelect({
  label,
  value,
  onChange,
  showLabel = false,
}: {
  label: string;
  value: Role;
  onChange: (role: Role) => void;
  /** Off in a holder's row, where the label is for screen readers only. */
  showLabel?: boolean;
}) {
  return (
    <Field label={label} hideLabel={!showLabel} className="w-48">
      <Select
        value={value}
        onValueChange={(role) => role !== value && onChange(role)}
        options={ROLES.map((known) => ({ value: known, label: ROLE_NAME[known]() }))}
      />
    </Field>
  );
}
