import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type FormEvent, useId, useState } from "react";
import { type JoinPolicy, TeamFields, teamNameIssue } from "~/components/TeamFields";
import { Button } from "~/components/ui/button";
import { Refusal, useRefusal } from "~/components/Refusal";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";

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
    return (
      <Navigate to="/c/$competitionId/teams/$teamId" params={{ competitionId, teamId }} replace />
    );
  }
  if (membership !== "spectator" || competition.status !== "registration") {
    return <Navigate to="/c/$competitionId/teams" params={{ competitionId }} replace />;
  }
  return <NewTeamForm competition={competition} />;
}

// The name is checked trimmed, as teams.create counts it. A taken name only
// the server can know, so it comes back as an alert above Submit.
function NewTeamForm({ competition }: { competition: ScopedCompetition }) {
  const create = useMutation(api.teams.create);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>("open");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { refused: serverRefused, refuse, clear } = useRefusal();
  const id = useId();
  const competitionId = competition._id;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const refused = teamNameIssue(name);
    setError(refused);
    if (refused !== null) return;

    setPending(true);
    clear();
    create({ competitionId, name: name.trim(), joinPolicy })
      .then((teamId) =>
        navigate({ to: "/c/$competitionId/teams/$teamId", params: { competitionId, teamId } }),
      )
      .catch(refuse)
      .finally(() => setPending(false));
  };

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-heading font-semibold tracking-tight">{m["teams.newTitle"]()}</h1>

      <TeamFields
        id={id}
        name={name}
        onNameChange={setName}
        joinPolicy={joinPolicy}
        onJoinPolicyChange={setJoinPolicy}
      />

      {error !== null && (
        <p role="alert" className="text-body text-destructive">
          {error}
        </p>
      )}
      <Refusal refused={serverRefused} />
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {m["teams.submit"]()}
        </Button>
      </div>
    </form>
  );
}
