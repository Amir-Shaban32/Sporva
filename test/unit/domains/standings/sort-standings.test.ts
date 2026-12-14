import { describe, expect, it } from "vitest";
import {
  sortKeyToOrderBy,
  SortKey,
} from "@domains/standings/sort-standings";

describe("sortKeyToOrderBy", () => {
  it.each<[SortKey, Record<string, "asc" | "desc">]>([
    ["points", { points: "desc" }],
    ["wins", { wins: "desc" }],
    ["draws", { draws: "desc" }],
    ["losses", { losses: "asc" }],
    ["goals_for", { goals_for: "desc" }],
    ["goals_against", { goals_against: "asc" }],
  ])("maps %s to %j", (key, expected) => {
    expect(sortKeyToOrderBy(key)).toEqual(expected);
  });
});
