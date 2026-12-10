import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Doc, Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useId, useState } from "react";
import { EmptyState, LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { Refusal, useRefusal } from "~/components/Refusal";
import { useCompetitionScope } from "~/lib/competitionScope";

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

const sectionHeading = "text-title font-semibold";
const input =
  "h-9 w-full max-w-sm rounded-sm border border-input bg-transparent px-3 text-body outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";
const row =
  "flex flex-wrap items-center justify-between gap-3 rounded-sm p-3 ring-1 ring-foreground/10";

// Nothing checks the status: roles stay editable once a Competition has ended.
// Every control reads the live list, so a refused write snaps it back by itself;
// the refusal is an alert at the top of its section, which takes focus.
function Roles() {
  const { competition } = useCompetitionScope();
  const holders = useQuery(api.competitionRoles.list, { competitionId: competition._id });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-heading font-semibold tracking-tight">{m["section.roles"]()}</h1>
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
  const headingId = useId();
  const { refused, refuse, clear } = useRefusal();
  const write = (written: Promise<unknown>) => {
    clear();
    written.catch(refuse);
  };

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className={sectionHeading}>
        {m["roles.holders"]()}
      </h2>
      <Refusal refused={refused} />
      {holders === undefined ? (
        <LoadingView />
      ) : holders.length === 0 ? (
        <EmptyState title={m["roles.emptyTitle"]()} body={m["roles.emptyBody"]()} />
      ) : (
        <ul aria-labelledby={headingId} className="flex flex-col gap-2">
          {holders.map((holder) => (
            <li key={holder.userId} role="group" aria-label={holder.displayName} className={row}>
              <Person person={holder} />
              <div className="flex items-center gap-2">
                <RoleSelect
                  label={m["roles.role"]()}
                  value={holder.role}
                  onChange={(role) => write(set({ competitionId, userId: holder.userId, role }))}
                />
                <Button
                  variant="outline"
                  onClick={() => write(revoke({ competitionId, userId: holder.userId }))}
                >
                  {m["roles.revoke"]()}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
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
  const headingId = useId();
  const searchId = useId();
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
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className={sectionHeading}>
        {m["roles.addPerson"]()}
      </h2>
      <Refusal refused={refused} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-1 flex-col gap-2">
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
        <RoleSelect label={m["roles.grantAs"]()} value={role} onChange={setRole} showLabel />
      </div>
      {results !== undefined && results.length === 0 && (
        <p className="text-body text-muted-foreground">{m["users.noMatches"]()}</p>
      )}
      <ul aria-label={m["roles.results"]()} className="flex flex-col gap-2">
        {results?.map((user) => (
          <li key={user.userId} role="group" aria-label={user.displayName} className={row}>
            <Person person={user} />
            <Button onClick={() => add(user.userId)}>{m["roles.add"]()}</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Person({ person }: { person: { displayName: string; email?: string } }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <UserIdentity user={person} />
      {person.email !== undefined && (
        <p className="truncate text-body text-muted-foreground">{person.email}</p>
      )}
    </div>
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
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={showLabel ? "text-body font-semibold" : "sr-only"}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const role = ROLES.find((known) => known === event.target.value);
          if (role !== undefined && role !== value) onChange(role);
        }}
        className={input}
      >
        {ROLES.map((known) => (
          <option key={known} value={known}>
            {ROLE_NAME[known]()}
          </option>
        ))}
      </select>
    </div>
  );
}
