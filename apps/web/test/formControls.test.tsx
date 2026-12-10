import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { type FormEvent, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "~/components/ui/checkbox";
import { Field } from "~/components/ui/field";
import { InlineAlert } from "~/components/ui/inline-alert";
import { Input, Textarea } from "~/components/ui/input";
import { Radio, RadioGroup } from "~/components/ui/radio-group";
import { Select } from "~/components/ui/select";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { descriptionOf as description } from "./controls";

// The form primitives (docs/design/components.md#input-and-textarea): what a
// keyboard or screen-reader user meets, queried by role and name.

describe("Field", () => {
  it("names its control by the label and reads its hint and error", () => {
    render(
      <Field label="Team name" hint="Shown on Standings" error="That name is taken">
        <Input value="" onChange={() => {}} />
      </Field>,
    );

    const input = screen.getByRole("textbox", { name: "Team name" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(description(input)).toBe("Shown on Standings That name is taken");
  });

  it("is not invalid and describes nothing while it has no error", () => {
    render(
      <Field label="Description">
        <Textarea value="" onChange={() => {}} />
      </Field>,
    );

    const textarea = screen.getByRole("textbox", { name: "Description" });
    expect(textarea.hasAttribute("aria-invalid")).toBe(false);
    expect(textarea.hasAttribute("aria-describedby")).toBe(false);
  });

  it("shows an N of M counter past 80% of a limit, never a maxLength", () => {
    const { rerender } = render(
      <Field label="Reason" limit={{ length: 7, max: 10 }}>
        <Textarea value="1234567" onChange={() => {}} />
      </Field>,
    );
    expect(screen.queryByText("7 of 10")).toBeNull();

    rerender(
      <Field label="Reason" limit={{ length: 9, max: 10 }}>
        <Textarea value="123456789" onChange={() => {}} />
      </Field>,
    );
    const textarea = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Reason" });
    expect(description(textarea)).toBe("9 of 10");
    expect(textarea.hasAttribute("maxlength")).toBe(false);
  });
});

describe("Select", () => {
  function TeamSelect({ onChange = () => {} }: { onChange?: (team: string) => void }) {
    const [team, setTeam] = useState("ana");
    return (
      <Field label="Team">
        <Select
          value={team}
          onValueChange={(next) => {
            setTeam(next);
            onChange(next);
          }}
          options={[
            { value: "ana", label: "Ana's team" },
            { value: "rui", label: "Rui's team" },
          ]}
        />
      </Field>
    );
  }

  it("is named by its Field label, shows the chosen label and picks another", async () => {
    const onChange = vi.fn();
    render(<TeamSelect onChange={onChange} />);

    const trigger = screen.getByRole("combobox", { name: "Team" });
    expect(trigger.textContent).toContain("Ana's team");

    fireEvent.click(trigger);
    const rui = await screen.findByRole("option", { name: "Rui's team" });
    // Base UI ignores a click that lands in the instant the popup opens.
    await waitFor(() => {
      fireEvent.click(rui);
      expect(onChange).toHaveBeenCalledWith("rui");
    });
    await waitFor(() => expect(trigger.textContent).toContain("Rui's team"));
  });
});

describe("Checkbox and CheckboxGroup", () => {
  it("is named by its label, which toggles it", async () => {
    const onCheckedChange = vi.fn();
    render(
      <Checkbox checked={false} onCheckedChange={onCheckedChange}>
        Admin
      </Checkbox>,
    );

    fireEvent.click(screen.getByText("Admin"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("checkbox", { name: "Admin" }).getAttribute("aria-checked")).toBe(
      "false",
    );
  });

  it("groups checkboxes under the Field label and reports the chosen values", async () => {
    const onValueChange = vi.fn();
    render(
      <Field label="Linked Entries" group>
        <CheckboxGroup value={["a"]} onValueChange={onValueChange}>
          <Checkbox value="a">First</Checkbox>
          <Checkbox value="b">Second</Checkbox>
        </CheckboxGroup>
      </Field>,
    );

    expect(screen.getByRole("group", { name: "Linked Entries" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "First" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Second" }));
    expect(onValueChange).toHaveBeenCalledWith(["a", "b"]);
  });
});

describe("RadioGroup and Radio", () => {
  it("is a radiogroup named by its Field, each Radio described by its description", async () => {
    const onValueChange = vi.fn();
    render(
      <Field label="Preset" group>
        <RadioGroup value="blank" onValueChange={onValueChange}>
          <Radio value="blank" label="Blank" description="Start from nothing" />
          <Radio value="2026" label="2026 season" description="This year's rules" />
        </RadioGroup>
      </Field>,
    );

    expect(screen.getByRole("radiogroup", { name: "Preset" })).toBeTruthy();
    const season = screen.getByRole("radio", { name: "2026 season" });
    expect(description(season)).toBe("This year's rules");
    expect(screen.getByRole("radio", { name: "Blank" }).getAttribute("aria-checked")).toBe("true");

    fireEvent.click(screen.getByText("2026 season"));
    expect(onValueChange).toHaveBeenCalledWith("2026");
  });
});

describe("useInvalidFocus", () => {
  function TwoFieldForm() {
    const [errors, setErrors] = useState<{ name: string | null; team: string | null }>({
      name: null,
      team: null,
    });
    const [team, setTeam] = useState("");
    const [formRef, focusFirstInvalid] = useInvalidFocus();
    const submit = (event: FormEvent) => {
      event.preventDefault();
      setErrors({ name: null, team: team === "" ? "Choose a Team" : null });
      focusFirstInvalid();
    };
    return (
      <form ref={formRef} noValidate onSubmit={submit}>
        <Field label="Name" error={errors.name}>
          <Input value="" onChange={() => {}} />
        </Field>
        <Field label="Team" error={errors.team}>
          <Select
            value={team}
            onValueChange={setTeam}
            placeholder="Choose"
            options={[{ value: "ana", label: "Ana's team" }]}
          />
        </Field>
        <button type="submit">Save</button>
      </form>
    );
  }

  it("moves focus to the first invalid field on submit, with Submit still enabled", async () => {
    render(<TwoFieldForm />);

    const save = screen.getByRole("button", { name: "Save" });
    fireEvent.click(save);

    const team = screen.getByRole("combobox", { name: "Team" });
    await waitFor(() => expect(document.activeElement).toBe(team));
    expect(description(team)).toBe("Choose a Team");
    expect((save as HTMLButtonElement).disabled).toBe(false);
  });
});

describe("InlineAlert", () => {
  it("is an alert that takes focus when it is the result of an action", () => {
    render(<InlineAlert focus>That name is taken. Choose another.</InlineAlert>);

    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("That name is taken. Choose another.");
    expect(document.activeElement).toBe(alert);
  });
});
