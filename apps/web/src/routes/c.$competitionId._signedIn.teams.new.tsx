import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type FormEvent, useState } from "react";
import { FormActions, FormSection } from "~/components/FormSection";
import { PageHeader } from "~/components/PageHeader";
import { type JoinPolicy, TeamFields, teamNameIssue } from "~/components/TeamFields";
import { type ScopedCompetition, useCompetitionScope } from "~/lib/competitionScope";
import { useFieldRefusal } from "~/lib/invalidFocus";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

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
  const [pending, setPending] = useState(false);
  const { formRef, error, refuse } = useFieldRefusal();
  const { refused: serverRefused, refuse: refuseServer, clear } = useRefusal();
  const competitionId = competition._id;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (refuse(teamNameIssue(name))) return;

    setPending(true);
    clear();
    create({ competitionId, name: name.trim(), joinPolicy })
      .then((teamId) =>
        navigate({ to: "/c/$competitionId/teams/$teamId", params: { competitionId, teamId } }),
      )
      .catch(refuseServer)
      .finally(() => setPending(false));
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader title={m["teams.newTitle"]()} />
      <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-6">
        <FormSection title={m["teams.section.team"]()} reason={m["teams.section.teamReason"]()}>
          <TeamFields
            name={name}
            onNameChange={setName}
            nameError={error}
            joinPolicy={joinPolicy}
            onJoinPolicyChange={setJoinPolicy}
          />
        </FormSection>

        <FormActions
          submit={m["teams.submit"]()}
          pending={pending}
          cancel={{ to: "/c/$competitionId/teams", params: { competitionId } }}
          alert={<InlineAlert focus={serverRefused}>{serverRefused?.text}</InlineAlert>}
        />
      </form>
    </div>
  );
}
