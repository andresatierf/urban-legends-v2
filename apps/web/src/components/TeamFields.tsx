import { TEAM_NAME_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Radio, RadioGroup } from "~/components/ui/radio-group";

export type JoinPolicy = "open" | "closed";
const JOIN_POLICIES: JoinPolicy[] = ["open", "closed"];

/** Why `name` is refused, checked trimmed as teams.create and teams.update count it; null when it passes. */
export function teamNameIssue(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" || trimmed.length > TEAM_NAME_MAX ? m["error.invalidName"]() : null;
}

type Props = {
  name: string;
  onNameChange: (name: string) => void;
  /** Why the name is refused, shown on it. */
  nameError: string | null;
  joinPolicy: JoinPolicy;
  onJoinPolicyChange: (joinPolicy: JoinPolicy) => void;
};

/** A Team's name and JoinPolicy, as both creating and editing one ask for them. */
export function TeamFields({
  name,
  onNameChange,
  nameError,
  joinPolicy,
  onJoinPolicyChange,
}: Props) {
  return (
    <>
      <Field label={m["teams.name"]()} error={nameError}>
        <Input
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          className="max-w-sm"
        />
      </Field>

      <Field label={m["teams.joinPolicyLegend"]()} group>
        <RadioGroup value={joinPolicy} onValueChange={onJoinPolicyChange}>
          {JOIN_POLICIES.map((policy) => (
            <Radio
              key={policy}
              value={policy}
              label={m[`teams.joinPolicy.${policy}`]()}
              description={
                policy === "open"
                  ? m["teams.joinPolicyOpenDescription"]()
                  : m["teams.joinPolicyClosedDescription"]()
              }
            />
          ))}
        </RadioGroup>
      </Field>
    </>
  );
}
