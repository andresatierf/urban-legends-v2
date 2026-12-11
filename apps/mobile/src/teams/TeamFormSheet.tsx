import { TEAM_NAME_MAX } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import type { TextInput } from "react-native";
import { Button } from "../components/Button";
import { RadioGroup } from "../components/Choice";
import { Field } from "../components/Field";
import { InlineAlert, useInlineRefusal } from "../components/InlineAlert";
import { Sheet } from "../components/Sheet";
import { focusFirstInvalid } from "../forms/Form";

type JoinPolicy = "open" | "closed";

/** The client's check of a trimmed Team name; the server checks it again, and that it is free. */
function teamNameValid(trimmed: string) {
  return trimmed !== "" && trimmed.length <= TEAM_NAME_MAX;
}

/**
 * Create Team's and Edit Team's one form, a Team's name and JoinPolicy. It is
 * dialog-sized (two fields, no Evidence, no choice that changes the form), so it
 * is a Sheet over the screen it was opened from
 * (docs/design/screens.md#forms-sections-with-side-labels-short-forms-in-a-dialog).
 * A name the client refuses is the Name Field's error, and takes focus; the
 * server's refusal (a taken name) shows above the submit. `write` gets the
 * trimmed name; once it lands, `onDone` leaves.
 */
export function TeamFormSheet({
  title,
  submitLabel,
  initial,
  write,
  onDone,
}: {
  title: string;
  submitLabel: string;
  initial: { name: string; joinPolicy: JoinPolicy };
  write: (fields: { name: string; joinPolicy: JoinPolicy }) => Promise<unknown>;
  onDone: () => void;
}) {
  const router = useRouter();
  const { message, pending, run } = useInlineRefusal();
  const [name, setName] = useState(initial.name);
  const [joinPolicy, setJoinPolicy] = useState<JoinPolicy>(initial.joinPolicy);
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const nameRef = useRef<TextInput>(null);

  const submit = async () => {
    const trimmed = name.trim();
    const error = teamNameValid(trimmed) ? undefined : m["error.invalidName"]();
    setNameError(error);
    if (focusFirstInvalid([[error, nameRef]])) return;
    if (await run(() => write({ name: trimmed, joinPolicy }))) onDone();
  };

  return (
    <Sheet title={title} onClose={() => router.back()}>
      <Field
        ref={nameRef}
        label={m["teams.name"]()}
        limit={TEAM_NAME_MAX}
        error={nameError}
        value={name}
        onChangeText={setName}
      />
      <RadioGroup
        label={m["teams.joinPolicyLegend"]()}
        options={[
          {
            value: "open",
            label: m["teams.joinPolicy.open"](),
            description: m["teams.joinPolicyOpenDescription"](),
          },
          {
            value: "closed",
            label: m["teams.joinPolicy.closed"](),
            description: m["teams.joinPolicyClosedDescription"](),
          },
        ]}
        value={joinPolicy}
        onChange={setJoinPolicy}
      />
      <InlineAlert message={message} />
      <Button label={submitLabel} pending={pending} onPress={() => void submit()} />
    </Sheet>
  );
}
