import {
  type MissionDraft,
  type MissionField,
  type MissionIssue,
  missionIssues,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { LinkProps } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { FormActions, FormSection } from "~/components/FormSection";
import { Checkbox } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { Input, Textarea } from "~/components/ui/input";
import { wallTime, zonedInstant } from "~/lib/datetime";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

// The one form `manage/missions/new` and a Mission's page share. The window is
// wall times in the Competition's zone, which the form names; the limit is a
// number unless Unlimited is ticked. Each field shows the domain rule it breaks,
// so a refused form never reaches the server.

/** What the inputs hold: the text the manager typed, before it is a draft. */
type MissionValues = {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  points: string;
  limit: string;
  unlimited: boolean;
};

export const NEW_MISSION: MissionValues = {
  title: "",
  description: "",
  startsAt: "",
  endsAt: "",
  points: "",
  limit: "1",
  unlimited: false,
};

/** A stored Mission as the form shows it, its window read in `timeZone`. */
export function missionValues(mission: MissionDraft, timeZone: string): MissionValues {
  return {
    title: mission.title,
    description: mission.description,
    startsAt: wallTime(mission.startsAt, timeZone),
    endsAt: wallTime(mission.endsAt, timeZone),
    points: String(mission.points),
    limit: String(mission.maxCompletionsPerTeam ?? 1),
    unlimited: mission.maxCompletionsPerTeam === null,
  };
}

// Blank numbers are NaN, so the rules refuse them as they refuse any other.
const numberOf = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));

function draftOf(values: MissionValues, timeZone: string): MissionDraft {
  return {
    title: values.title,
    description: values.description,
    startsAt: zonedInstant(values.startsAt, timeZone),
    endsAt: zonedInstant(values.endsAt, timeZone),
    points: numberOf(values.points),
    maxCompletionsPerTeam: values.unlimited ? null : numberOf(values.limit),
  };
}

type Props = {
  initial: MissionValues;
  timeZone: string;
  submitLabel: string;
  /** Sends the checked draft; a refusal it throws shows above Submit. */
  onSubmit: (draft: MissionDraft) => Promise<unknown>;
  /** The words for a refusal, when the domain's own message needs more context. */
  refusalText?: (error: unknown) => string;
  /** Shows the Mission without a way to change it. */
  readOnly?: boolean;
  /** Where Cancel goes. */
  cancel: LinkProps;
};

export function MissionForm({
  initial,
  timeZone,
  submitLabel,
  onSubmit,
  refusalText,
  readOnly = false,
  cancel,
}: Props) {
  const [values, setValues] = useState(initial);
  const [issues, setIssues] = useState<MissionIssue[]>([]);
  // A window refusal sits on the date that breaks it: an empty start, else the end.
  const [windowOn, setWindowOn] = useState<"startsAt" | "endsAt">("endsAt");
  const [pending, setPending] = useState(false);
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  const { refused, refuse, clear } = useRefusal(refusalText);

  const set = (change: Partial<MissionValues>) =>
    setValues((current) => ({ ...current, ...change }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const draft = draftOf(values, timeZone);
    const found = missionIssues(draft);
    setIssues(found);
    setWindowOn(Number.isNaN(draft.startsAt) ? "startsAt" : "endsAt");
    if (found.length > 0) return focusFirstInvalid();
    setPending(true);
    clear();
    onSubmit(draft)
      .catch(refuse)
      .finally(() => setPending(false));
  };

  const issueOf = (field: MissionField) => {
    const issue = issues.find((candidate) => candidate.field === field);
    return issue === undefined ? null : m[`error.${issue.code}`]();
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-6">
      <FormSection
        title={m["mission.manage.section.what"]()}
        reason={m["mission.manage.section.whatReason"]()}
      >
        <Field label={m["mission.manage.title"]()} error={issueOf("title")}>
          <Input
            value={values.title}
            disabled={readOnly}
            onChange={(e) => set({ title: e.target.value })}
            className="max-w-sm"
          />
        </Field>

        <Field label={m["mission.criterion"]()} error={issueOf("description")}>
          <Textarea
            value={values.description}
            disabled={readOnly}
            onChange={(e) => set({ description: e.target.value })}
            rows={4}
          />
        </Field>
      </FormSection>

      <FormSection
        title={m["mission.manage.section.when"]()}
        reason={m["mission.manage.section.whenReason"]()}
      >
        <p className="text-body text-muted-foreground">
          {m["competition.timesIn"]({ timezone: timeZone })}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["startsAt", "endsAt"] as const).map((key) => (
            <Field
              key={key}
              label={m[`mission.manage.${key}`]()}
              error={key === windowOn ? issueOf("window") : null}
            >
              <Input
                type="datetime-local"
                value={values[key]}
                disabled={readOnly}
                onChange={(e) => set({ [key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
      </FormSection>

      <FormSection
        title={m["mission.manage.section.points"]()}
        reason={m["mission.manage.section.pointsReason"]()}
      >
        <Field label={m["mission.manage.pointsLabel"]()} error={issueOf("points")}>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            value={values.points}
            disabled={readOnly}
            onChange={(e) => set({ points: e.target.value })}
            className="max-w-sm"
          />
        </Field>

        <div className="flex flex-col gap-2">
          <Field label={m["mission.manage.limitLabel"]()} error={issueOf("maxCompletionsPerTeam")}>
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={values.unlimited ? "" : values.limit}
              disabled={readOnly || values.unlimited}
              onChange={(e) => set({ limit: e.target.value })}
              className="max-w-sm"
            />
          </Field>
          {readOnly ? (
            values.unlimited && (
              <p className="text-body text-muted-foreground">{m["mission.manage.unlimited"]()}</p>
            )
          ) : (
            <Checkbox
              checked={values.unlimited}
              onCheckedChange={(unlimited) => set({ unlimited })}
            >
              {m["mission.manage.unlimited"]()}
            </Checkbox>
          )}
        </div>
      </FormSection>

      {!readOnly && (
        <FormActions
          submit={submitLabel}
          pending={pending}
          cancel={cancel}
          alert={<InlineAlert focus={refused}>{refused?.text}</InlineAlert>}
        />
      )}
    </form>
  );
}
