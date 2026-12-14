import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useToday } from "~/lib/today";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("is the current day in the given timezone", () => {
  // 23:30 on 1 March in UTC is already 08:30 on 2 March in Tokyo.
  vi.setSystemTime(Date.UTC(2026, 2, 1, 23, 30));

  expect(renderHook(() => useToday("Asia/Tokyo")).result.current).toBe("2026-03-02");
  expect(renderHook(() => useToday("UTC")).result.current).toBe("2026-03-01");
});

test("moves on to the next day after midnight in that timezone, with no rerender from outside", () => {
  // 23:59 on 2 March in Tokyo.
  vi.setSystemTime(Date.UTC(2026, 2, 2, 14, 59));
  const hook = renderHook(() => useToday("Asia/Tokyo"));
  expect(hook.result.current).toBe("2026-03-02");

  act(() => {
    vi.advanceTimersByTime(2 * 60 * 1000);
  });

  expect(hook.result.current).toBe("2026-03-03");
});
