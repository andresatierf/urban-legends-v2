import {
  type MissionDraft,
  type MissionField,
  type MissionIssue,
  missionIssues,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { Field } from "~/components/CompetitionDetailsFields";
import { FieldError, fieldControl } from "~/components/FormFields";
import { Refusal, useRefusal } from "~/components/Refusal";
import { Button } from "~/components/ui/button";
import { wallTime, zonedInstant } from "~/lib/datetime";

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
};

export function MissionForm({
  initial,
  timeZone,
  submitLabel,
  onSubmit,
  refusalText,
  readOnly = false,
}: Props) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const [issues, setIssues] = useState<MissionIssue[]>([]);
  const [pending, setPending] = useState(false);
  const { refused, refuse, clear } = useRefusal(refusalText);

  const set = (change: Partial<MissionValues>) =>
    setValues((current) => ({ ...current, ...change }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const draft = draftOf(values, timeZone);
    const found = missionIssues(draft);
    setIssues(found);
    if (found.length > 0) return;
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
  // The control's error wiring, so the refusal is read with the field.
  const described = (field: MissionField) =>
    issueOf(field) === null
      ? {}
      : { "aria-invalid": true, "aria-describedby": `${id}-${field}-error` };
  const error = (field: MissionField) => (
    <FieldError id={`${id}-${field}-error`} error={issueOf(field)} />
  );

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <FieldWithError error={error("title")}>
        <Field id={`${id}-title`} label={m["mission.manage.title"]()}>
          <input
            id={`${id}-title`}
            value={values.title}
            disabled={readOnly}
            onChange={(e) => set({ title: e.target.value })}
            className={fieldControl}
            {...described("title")}
          />
        </Field>
      </FieldWithError>

      <FieldWithError error={error("description")}>
        <Field id={`${id}-description`} label={m["mission.criterion"]()}>
          <textarea
            id={`${id}-description`}
            value={values.description}
            disabled={readOnly}
            onChange={(e) => set({ description: e.target.value })}
            rows={4}
            className={`${fieldControl} h-auto py-2`}
            {...described("description")}
          />
        </Field>
      </FieldWithError>

      <div className="flex flex-col gap-3">
        <p className="text-body text-muted-foreground">
          {m["competition.timesIn"]({ timezone: timeZone })}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["startsAt", "endsAt"] as const).map((key) => (
            <Field key={key} id={`${id}-${key}`} label={m[`mission.manage.${key}`]()}>
              <input
                id={`${id}-${key}`}
                type="datetime-local"
                value={values[key]}
                disabled={readOnly}
                onChange={(e) => set({ [key]: e.target.value })}
                className={fieldControl}
                {...described("window")}
              />
            </Field>
          ))}
        </div>
        {error("window")}
      </div>

      <FieldWithError error={error("points")}>
        <Field id={`${id}-points`} label={m["mission.manage.pointsLabel"]()}>
          <input
            id={`${id}-points`}
            type="number"
            inputMode="numeric"
            min={1}
            value={values.points}
            disabled={readOnly}
            onChange={(e) => set({ points: e.target.value })}
            className={fieldControl}
            {...described("points")}
          />
        </Field>
      </FieldWithError>

      <FieldWithError error={error("maxCompletionsPerTeam")}>
        <Field id={`${id}-limit`} label={m["mission.manage.limitLabel"]()}>
          <input
            id={`${id}-limit`}
            type="number"
            inputMode="numeric"
            min={1}
            value={values.unlimited ? "" : values.limit}
            disabled={readOnly || values.unlimited}
            onChange={(e) => set({ limit: e.target.value })}
            className={fieldControl}
            {...described("maxCompletionsPerTeam")}
          />
        </Field>
        <label className="flex items-center gap-2 text-body">
          <input
            type="checkbox"
            checked={values.unlimited}
            disabled={readOnly}
            onChange={(e) => set({ unlimited: e.target.checked })}
          />
          {m["mission.manage.unlimited"]()}
        </label>
      </FieldWithError>

      <Refusal refused={refused} />
      {!readOnly && (
        <div>
          <Button type="submit" size="lg" disabled={pending}>
            {submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}

function FieldWithError({ children, error }: { children: ReactNode; error: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {children}
      {error}
    </div>
  );
}
