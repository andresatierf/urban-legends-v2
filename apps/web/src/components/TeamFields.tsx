import { TEAM_NAME_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { input } from "~/components/CompetitionDetailsFields";
import { RadioOption } from "~/components/RadioOption";

export type JoinPolicy = "open" | "closed";
const JOIN_POLICIES: JoinPolicy[] = ["open", "closed"];

/** Why `name` is refused, checked trimmed as teams.create and teams.update count it; null when it passes. */
export function teamNameIssue(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" || trimmed.length > TEAM_NAME_MAX ? m["error.invalidName"]() : null;
}

type Props = {
  /** Prefix for the fields' ids, unique on the page. */
  id: string;
  name: string;
  onNameChange: (name: string) => void;
  joinPolicy: JoinPolicy;
  onJoinPolicyChange: (joinPolicy: JoinPolicy) => void;
};

/** A Team's name and JoinPolicy, as both creating and editing one ask for them. */
export function TeamFields({ id, name, onNameChange, joinPolicy, onJoinPolicyChange }: Props) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-name`} className="text-body font-semibold">
          {m["teams.name"]()}
        </label>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          className={`${input} h-9`}
        />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-body font-semibold">{m["teams.joinPolicyLegend"]()}</legend>
        {JOIN_POLICIES.map((policy) => (
          <RadioOption
            key={policy}
            id={`${id}-${policy}`}
            name="joinPolicy"
            checked={joinPolicy === policy}
            onChange={() => onJoinPolicyChange(policy)}
            label={m[`teams.joinPolicy.${policy}`]()}
            description={
              policy === "open"
                ? m["teams.joinPolicyOpenDescription"]()
                : m["teams.joinPolicyClosedDescription"]()
            }
          />
        ))}
      </fieldset>
    </>
  );
}
