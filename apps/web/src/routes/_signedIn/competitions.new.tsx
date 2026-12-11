import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import {
  can,
  DEFAULT_TIMEZONE,
  isTimezone,
  PRESET_KEYS,
  PRESETS,
  type PresetKey,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useMutation } from "convex/react";
import { type FormEvent, useState } from "react";
import {
  CompetitionDetailsFields,
  type DetailsIssues,
  detailsInstants,
  detailsIssues,
  NO_DETAILS,
} from "~/components/CompetitionDetailsFields";
import { FormActions, FormSection } from "~/components/FormSection";
import { PageHeader } from "~/components/PageHeader";
import { Shell } from "~/components/shell/Shell";
import { Forbidden } from "~/components/states";
import { Field } from "~/components/ui/field";
import { Radio, RadioGroup } from "~/components/ui/radio-group";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { useSession } from "~/lib/session";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

export const Route = createFileRoute("/_signedIn/competitions/new")({
  component: NewCompetition,
});

// Outside any Competition, so the viewer's grants hold their System roles only.
function NewCompetition() {
  const session = useSession();
  return (
    <Shell>
      {session.state === "signedIn" && can(session.viewer.grants, "createCompetition") ? (
        <NewCompetitionForm userTimezone={session.viewer.user.timezone} />
      ) : (
        <Forbidden />
      )}
    </Shell>
  );
}

type Start = PresetKey | "blank";

// The dates are wall times in the zone the new Competition will have: the
// Preset's, or for Blank the creator's own when valid, as competitions.create
// decides it. A taken name only the server can know, so it comes back as an alert.
function NewCompetitionForm({ userTimezone }: { userTimezone: string | undefined }) {
  const create = useMutation(api.competitions.create);
  const navigate = useNavigate();
  const [start, setStart] = useState<Start>("2026");
  const [details, setDetails] = useState(NO_DETAILS);
  const [issues, setIssues] = useState<DetailsIssues>({});
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  const { refused: serverRefused, refuse, clear } = useRefusal();

  const timezone =
    start === "blank"
      ? userTimezone !== undefined && isTimezone(userTimezone)
        ? userTimezone
        : DEFAULT_TIMEZONE
      : PRESETS[start].config.timezone;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const { name, description } = details;
    const at = detailsInstants(details.dates, timezone);
    const refused = detailsIssues(name, at);
    setIssues(refused);
    if (Object.keys(refused).length > 0) return focusFirstInvalid();

    setPending(true);
    clear();
    create({
      name,
      description,
      start: start === "blank" ? { blank: true } : { preset: start },
      ...at,
    })
      .then((competitionId) =>
        navigate(
          start === "blank"
            ? { to: "/c/$competitionId/manage/configuration", params: { competitionId } }
            : { to: "/c/$competitionId/manage", params: { competitionId } },
        ),
      )
      .catch(refuse)
      .finally(() => setPending(false));
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader title={m["page.newCompetition"]()} />
      <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-6">
        <FormSection
          title={m["newCompetition.section.start"]()}
          reason={m["newCompetition.section.startReason"]()}
        >
          <Field label={m["newCompetition.startingPoint"]()} hideLabel group>
            <RadioGroup value={start} onValueChange={setStart}>
              {PRESET_KEYS.map((key) => (
                <Radio
                  key={key}
                  value={key}
                  label={PRESETS[key].label}
                  description={PRESETS[key].description}
                />
              ))}
              <Radio
                value="blank"
                label={m["newCompetition.blank"]()}
                description={m["newCompetition.blankDescription"]()}
              />
            </RadioGroup>
          </Field>
        </FormSection>

        <CompetitionDetailsFields
          value={details}
          onChange={setDetails}
          timezone={timezone}
          issues={issues}
        />

        <FormActions
          submit={m["newCompetition.create"]()}
          pending={pending}
          cancel={{ to: "/" }}
          alert={<InlineAlert focus={serverRefused}>{serverRefused?.text}</InlineAlert>}
        />
      </form>
    </div>
  );
}
