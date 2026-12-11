import { expect, test } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import { displayName } from "@urban-legends/domain";
import { Image } from "react-native";
import { UserIdentity } from "../src/components/UserIdentity";

test("a deleted User shows the translated label over a neutral glyph, with no picture", () => {
  render(<UserIdentity user={displayName({ deletedAt: 1 })} />);

  expect(screen.getByText("Deleted user")).toBeTruthy();
  // A neutral glyph: no initial, no picture.
  expect(screen.queryByText("D")).toBeNull();
  expect(screen.UNSAFE_queryAllByType(Image)).toHaveLength(0);
});

test("a User with a picture shows it", () => {
  render(<UserIdentity user={{ displayName: "Lia", imageUrl: "https://img.test/lia.png" }} />);

  expect(screen.getByText("Lia")).toBeTruthy();
  expect(screen.UNSAFE_queryAllByType(Image)).toHaveLength(1);
});

test("a User with no picture shows their initial", () => {
  render(<UserIdentity user={{ displayName: "lia" }} variant="avatar" />);

  expect(screen.getByText("L")).toBeTruthy();
  expect(screen.UNSAFE_queryAllByType(Image)).toHaveLength(0);
});
