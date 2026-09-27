import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { TEAM_NAME_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type FormEvent, useId, useState } from "react";
import { input } from "~/components/CompetitionDetailsFields";
import { RadioOption } from "~/components/RadioOption";
import { Button } from "~/components/ui/button";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";
import { toastRefusal } from "~/lib/refusal";

export const Route = createFileRoute("/c/$competitionId/_signedIn/teams/new")({
  component: NewTeamGate,
});

// Not the caller's page rather than forbidden: a Player or Captain already has
// a Team, so they land on it, and outside registration there is none to create.
// Once a create succeeds the live scope makes the creator a Captain, so this
// sends them to the same page the form navigates to.
function NewTeamGate() {
  const { competition, membership, teamId } = useCompetitionScope();
  const competitionId = competition._id;
  if (membership !== "spectator" && teamId !== undefined) {
    return <Navigate to="/c/$competitionId/teams/$teamId" params={{ competitionId, teamId }} replace />;
  }
  if (membership !== "spectator" || competition.status !== "registration") {
    return <Navigate to="/c/$competitionId/teams" params={{ competitionId }} replace />;
  }
  return <NewTeamForm competition={competition} />;
}

type JoinPolicy = "open" | "closed";
const JOIN_POLICIES: JoinPolicy[] = ["open", "closed"];

// The name is checked trimmed, as teams.create counts it. A taken name only
// the server can know, so it comes back as a toast.
function NewTeamForm({ competition }: { competition: ScopedCompetition }) {
  const create = useMutation(api.teams.create);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>("open");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const id = useId();
  const competitionId = competition._id;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    const refused = trimmed === "" || trimmed.length > TEAM_NAME_MAX ? m["error.invalidName"]() : null;
    setError(refused);
    if (refused !== null) return;

    setPending(true);
    create({ competitionId, name: trimmed, joinPolicy })
      .then((teamId) => navigate({ to: "/c/$competitionId/teams/$teamId", params: { competitionId, teamId } }))
      .catch(toastRefusal)
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["teams.newTitle"]()}</h1>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-name`} className="text-sm font-medium">
          {m["teams.name"]()}
        </label>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={`${input} h-9`}
        />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium">{m["teams.joinPolicyLegend"]()}</legend>
        {JOIN_POLICIES.map((policy) => (
          <RadioOption
            key={policy}
            id={`${id}-${policy}`}
            name="joinPolicy"
            checked={joinPolicy === policy}
            onChange={() => setJoinPolicy(policy)}
            label={m[`teams.joinPolicy.${policy}`]()}
            description={
              policy === "open" ? m["teams.joinPolicyOpenDescription"]() : m["teams.joinPolicyClosedDescription"]()
            }
          />
        ))}
      </fieldset>

      {error !== null && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {m["teams.submit"]()}
        </Button>
      </div>
    </form>
  );
}
