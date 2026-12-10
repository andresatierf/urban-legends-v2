import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { UserIdentity } from "~/components/UserIdentity";

test("a Deleted User shows the neutral label, with no photo and no initial", () => {
  const { container } = render(<UserIdentity user={{ deleted: true }} />);

  expect(screen.getByText("Deleted user")).toBeTruthy();
  expect(container.querySelector("img")).toBeNull();
  expect(screen.queryByText("D")).toBeNull();
});

test("a User with no photo shows their initial beside the name", () => {
  render(<UserIdentity user={{ displayName: "lia costa" }} />);

  expect(screen.getByText("L")).toBeTruthy();
  expect(screen.getByText("lia costa")).toBeTruthy();
});

test("an avatar alone keeps the name as its accessible label", () => {
  const { container } = render(
    <UserIdentity
      user={{ displayName: "Lia", imageUrl: "https://img/lia.png" }}
      showName={false}
    />,
  );

  expect(container.querySelector("img")?.getAttribute("alt")).toBe("");
  expect(screen.getByText("Lia").className).toContain("sr-only");
});
