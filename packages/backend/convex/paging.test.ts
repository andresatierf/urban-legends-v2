import { describe, expect, test } from "vitest";
import { clampLimit, takePage } from "./paging";

async function* rows<T>(items: T[], read: T[] = []) {
  for (const item of items) {
    read.push(item);
    yield item;
  }
}

describe("clampLimit", () => {
  test("floors the limit into 1..max", () => {
    expect(clampLimit(10, 100)).toBe(10);
    expect(clampLimit(2.9, 100)).toBe(2);
    expect(clampLimit(0, 100)).toBe(1);
    expect(clampLimit(-5, 100)).toBe(1);
    expect(clampLimit(500, 100)).toBe(100);
  });
});

describe("takePage", () => {
  test("takes up to the limit and says whether more remain", async () => {
    expect(await takePage(rows([1, 2, 3]), 2)).toEqual({ page: [1, 2], hasMore: true });
    expect(await takePage(rows([1, 2]), 2)).toEqual({ page: [1, 2], hasMore: false });
    expect(await takePage(rows([]), 2)).toEqual({ page: [], hasMore: false });
  });

  test("reads one row past the limit and no further", async () => {
    const read: number[] = [];
    await takePage(rows([1, 2, 3, 4, 5], read), 2);
    expect(read).toEqual([1, 2, 3]);
  });

  test("skips rows the selector drops and keeps what it returns", async () => {
    const select = async (n: number) => (n % 2 === 0 ? { n } : null);
    expect(await takePage(rows([1, 2, 3, 4, 5, 6]), 2, select)).toEqual({
      page: [{ n: 2 }, { n: 4 }],
      hasMore: true,
    });
    expect(await takePage(rows([1, 2, 3, 4, 5]), 2, select)).toEqual({
      page: [{ n: 2 }, { n: 4 }],
      hasMore: false,
    });
  });
});
