import { expect, jest, test } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { createRef } from "react";
import { AccessibilityInfo, View } from "react-native";
import { expectAnnounced, expectDisabledWithReason, expectTarget } from "./a11y";
import { announce } from "../src/a11y/announce";
import { Badge } from "../src/components/Badge";
import { Button, ButtonLink } from "../src/components/Button";
import { Field, FieldButton } from "../src/components/Field";
import { InlineAlert } from "../src/components/InlineAlert";
import { Loading } from "../src/components/Loading";
import { Sheet } from "../src/components/Sheet";
import { TextLink } from "../src/components/TextLink";

test("announce() speaks its message on both platforms", () => {
  const speak = jest
    .spyOn(AccessibilityInfo, "announceForAccessibility")
    .mockImplementation(() => {});
  const actual = jest.requireActual<typeof import("../src/a11y/announce")>("../src/a11y/announce");

  actual.announce("Entry recorded");

  expect(speak).toHaveBeenCalledWith("Entry recorded");
});

test("expectAnnounced sees a call to the mocked announce()", () => {
  announce("10 more shown");
  expectAnnounced("10 more shown");
});

test("a Button is a named 48pt button that runs its action", () => {
  const onPress = jest.fn();
  render(<Button label="Create team" onPress={onPress} />);

  const button = screen.getByRole("button", { name: "Create team" });
  expectTarget(button);
  fireEvent.press(button);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a pending Button keeps its name, is busy and natively disabled, and does nothing", () => {
  const onPress = jest.fn();
  render(<Button label="Create team" onPress={onPress} pending />);

  const button = screen.getByRole("button", { name: "Create team" });
  expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true });
  fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});

test("a Button disabled with a reason stays reachable, says why, and does nothing", () => {
  const onPress = jest.fn();
  render(<Button label="Claim" onPress={onPress} disabledReason="Only Team members can claim." />);

  const button = screen.getByRole("button", { name: "Claim" });
  expectDisabledWithReason(button, "Only Team members can claim.");
  expect(screen.getByText("Only Team members can claim.")).toBeTruthy();
  fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});

test("a ButtonLink is a named 48pt link", () => {
  render(<ButtonLink href="/teams" label="Browse teams" />);

  expectTarget(screen.getByRole("link", { name: "Browse teams" }));
});

test("an InlineAlert is an alert that takes screen-reader focus when it appears", () => {
  const focus = jest
    .spyOn(AccessibilityInfo, "sendAccessibilityEvent")
    .mockImplementation(() => {});
  const { rerender } = render(<InlineAlert message={undefined} />);
  expect(screen.queryByRole("alert")).toBeNull();

  rerender(<InlineAlert message="That name is taken." />);

  expect(screen.getByRole("alert")).toHaveTextContent("That name is taken.");
  expect(focus).toHaveBeenCalledTimes(1);
});

test("Loading shows nothing for 300ms, then one named indicator", () => {
  jest.useFakeTimers();
  try {
    render(<Loading />);
    expect(screen.queryByRole("progressbar")).toBeNull();

    act(() => jest.advanceTimersByTime(300));

    expect(screen.getByRole("progressbar", { name: "Loading…" })).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});

test("a Field is a 48pt input named by its label, with its hint read out", () => {
  render(<Field label="Team name" hint="Shown to everyone." value="" onChangeText={() => {}} />);

  const input = screen.getByLabelText("Team name");
  expectTarget(input);
  expect(input.props.accessibilityHint).toBe("Shown to everyone.");
  expect(screen.getByText("Shown to everyone.")).toBeTruthy();
});

test("a Field's error is shown under it and read first in its hint", () => {
  render(
    <Field
      label="Team name"
      hint="Shown to everyone."
      error="That name is taken."
      value="Owls"
      onChangeText={() => {}}
    />,
  );

  expect(screen.getByText("That name is taken.")).toBeTruthy();
  expect(screen.getByLabelText("Team name").props.accessibilityHint).toBe(
    "That name is taken. Shown to everyone.",
  );
});

test("a limited Field counts only past 80% of its limit", () => {
  const { rerender } = render(
    <Field label="Note" limit={10} value="abcdefgh" onChangeText={() => {}} />,
  );
  expect(screen.queryByText("8 of 10")).toBeNull();

  rerender(<Field label="Note" limit={10} value="abcdefghi" onChangeText={() => {}} />);

  expect(screen.getByText("9 of 10")).toBeTruthy();
});

test("a FieldButton is a 48pt button named by its label and value, saying if it is open", () => {
  const onPress = jest.fn();
  render(<FieldButton label="Date" value="3 Dec 2026" expanded={false} onPress={onPress} />);

  const button = screen.getByRole("button", { name: "Date, 3 Dec 2026" });
  expectTarget(button);
  expect(button.props.accessibilityState).toMatchObject({ expanded: false });
  fireEvent.press(button);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a TextLink is a named link that reaches 48pt with a hit slop and can say where it goes", () => {
  const onPress = jest.fn();
  render(<TextLink label="Open on the web" hint="Opens in your browser" onPress={onPress} />);

  const link = screen.getByRole("link", { name: "Open on the web" });
  expectTarget(link);
  expect(link.props.accessibilityHint).toBe("Opens in your browser");
  fireEvent.press(link);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a Badge shows its status as text, in its tone", () => {
  render(<Badge tone="success" label="Active" />);

  expect(screen.getByText("Active").props.className).toContain("text-success");
});

test("a Sheet focuses its title on open and returns focus to its trigger on close", () => {
  const focus = jest
    .spyOn(AccessibilityInfo, "sendAccessibilityEvent")
    .mockImplementation(() => {});
  focus.mockClear();
  const trigger = createRef<View>();
  const screenWith = (open: boolean) => (
    <>
      <View ref={trigger} accessible />
      {open && (
        <Sheet title="Show" trigger={trigger} onClose={() => {}}>
          <View />
        </Sheet>
      )}
    </>
  );
  const { rerender } = render(screenWith(true));
  expect(focus).toHaveBeenCalledTimes(1);
  expect(focus.mock.calls[0]![0]).not.toBe(trigger.current);

  rerender(screenWith(false));

  expect(focus).toHaveBeenLastCalledWith(trigger.current, "focus");
  focus.mockRestore();
});
