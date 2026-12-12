import { expect, test } from "@jest/globals";
import { renderHook } from "@testing-library/react-native";
import { useHeldPage } from "../src/components/heldPage";

type Props = { page: string[] | undefined; key?: string };

function held(initial: Props) {
  return renderHook(({ page, key }: Props) => useHeldPage(page, key), { initialProps: initial });
}

test("a longer page loading for the same key keeps the last page up", () => {
  const hook = held({ page: ["a"], key: "team1" });

  hook.rerender({ page: undefined, key: "team1" });
  expect(hook.result.current).toEqual(["a"]);

  hook.rerender({ page: ["a", "b"], key: "team1" });
  expect(hook.result.current).toEqual(["a", "b"]);
});

test("a page loading for another key shows nothing, not the old key's rows", () => {
  const hook = held({ page: ["a"], key: "team1" });

  hook.rerender({ page: undefined, key: "team2" });
  expect(hook.result.current).toBeUndefined();
});

test("with no key, the last page stays up across any new args", () => {
  const hook = held({ page: ["a"] });

  hook.rerender({ page: undefined });
  expect(hook.result.current).toEqual(["a"]);
});
