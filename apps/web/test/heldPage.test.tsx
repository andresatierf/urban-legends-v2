import { renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useHeldPage } from "~/lib/heldPage";

function held(initial: { page: string[] | undefined; key: string }) {
  return renderHook(({ page, key }) => useHeldPage(page, key), { initialProps: initial });
}

test("a longer page loading for the same key keeps the last page up", () => {
  const hook = held({ page: ["a"], key: "team1" });
  expect(hook.result.current).toEqual(["a"]);

  hook.rerender({ page: undefined, key: "team1" });
  expect(hook.result.current).toEqual(["a"]);

  hook.rerender({ page: ["a", "b"], key: "team1" });
  expect(hook.result.current).toEqual(["a", "b"]);
});

test("a page loading for another key shows nothing, not the old key's rows", () => {
  const hook = held({ page: ["a"], key: "team1" });

  hook.rerender({ page: undefined, key: "team2" });
  expect(hook.result.current).toBeUndefined();

  hook.rerender({ page: ["z"], key: "team2" });
  expect(hook.result.current).toEqual(["z"]);
});

test("nothing is held before the first page arrives", () => {
  const hook = held({ page: undefined, key: "team1" });
  expect(hook.result.current).toBeUndefined();
});
