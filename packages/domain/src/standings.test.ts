import { describe, expect, test } from "bun:test";
import { rankStandings, standingsLead } from "./standings";

const team = (name: string, total: number) => ({ teamId: `team_${name}`, name, total });

describe("rankStandings", () => {
  test.each<[number[], number[]]>([
    [
      [30, 30, 10],
      [1, 1, 3],
    ],
    [
      [5, -3],
      [1, 2],
    ],
    [
      [10, 20, 30],
      [1, 2, 3],
    ],
    [
      [7, 7, 7],
      [1, 1, 1],
    ],
  ])("ranks totals %p as %p", (totals, ranks) => {
    const rows = rankStandings(totals.map((total, i) => team(`T${i}`, total)));

    expect(rows.map((row) => row.rank)).toEqual(ranks);
  });

  test.each<[number[], (number | undefined)[]]>([
    [
      [50, 40, 40, 10],
      [undefined, 10, 0, 30],
    ],
    [
      [5, -3],
      [undefined, 8],
    ],
  ])("gives totals %p the gaps %p", (totals, gaps) => {
    const rows = rankStandings(totals.map((total, i) => team(`T${i}`, total)));

    expect(rows.map((row) => row.gapToNext)).toEqual(gaps);
  });

  test("orders equal totals by name, ignoring case", () => {
    const rows = rankStandings([team("Bravo", 20), team("charlie", 20), team("alpha", 20)]);

    expect(rows.map((row) => row.name)).toEqual(["alpha", "Bravo", "charlie"]);
  });

  test("gives tied leaders rank 1 and no gap", () => {
    expect(rankStandings([team("Bravo", 30), team("Alpha", 30), team("Charlie", 10)])).toEqual([
      { teamId: "team_Alpha", name: "Alpha", total: 30, rank: 1 },
      { teamId: "team_Bravo", name: "Bravo", total: 30, rank: 1 },
      { teamId: "team_Charlie", name: "Charlie", total: 10, rank: 3, gapToNext: 20 },
    ]);
  });

  test("gives a lone Team rank 1 and no gap", () => {
    expect(rankStandings([team("Alpha", 0)])).toEqual([
      { teamId: "team_Alpha", name: "Alpha", total: 0, rank: 1 },
    ]);
  });

  test("ranks nothing as nothing", () => {
    expect(rankStandings([])).toEqual([]);
  });

  test("keeps the extra fields and leaves the input alone", () => {
    const input = [
      { ...team("Low", 1), colour: "red" },
      { ...team("High", 9), colour: "blue" },
    ];
    const copy = structuredClone(input);

    const rows = rankStandings(input);

    expect(input).toEqual(copy);
    expect(rows.map((row) => row.colour)).toEqual(["blue", "red"]);
  });
});

describe("standingsLead", () => {
  const rows = rankStandings([
    { teamId: "a", name: "Alpha", total: 40 },
    { teamId: "b", name: "bravo", total: 30 },
    { teamId: "c", name: "Charlie", total: 30 },
    { teamId: "d", name: "Delta", total: 30 },
    { teamId: "e", name: "Echo", total: 29 },
  ]);

  test("a lone leader is just #1", () => {
    expect(standingsLead(rows, "a")).toBe("Your team is #1.");
  });

  test("names the one Team it is tied with, and the gap to the nearest Team above", () => {
    const pair = rankStandings([
      { teamId: "a", name: "Alpha", total: 40 },
      { teamId: "b", name: "bravo", total: 30 },
      { teamId: "c", name: "Charlie", total: 30 },
    ]);
    expect(standingsLead(pair, "c")).toBe(
      "Your team is #2 (tied with bravo), 10 points behind Alpha.",
    );
  });

  test("counts the Teams when more share its rank", () => {
    expect(standingsLead(rows, "b")).toBe(
      "Your team is #2 (tied with 2 other teams), 10 points behind Alpha.",
    );
  });

  test("one point behind is singular; no Team of the viewer's means no sentence", () => {
    expect(standingsLead(rows, "e")).toBe("Your team is #5, 1 point behind Delta.");
    expect(standingsLead(rows, undefined)).toBeUndefined();
    expect(standingsLead(rows, "z")).toBeUndefined();
  });
});
