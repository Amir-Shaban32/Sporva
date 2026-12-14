import { describe, expect, it } from "vitest";
import { computeStandings } from "@domains/standings/compute-standings";
import { SnapshotRow } from "@domains/standings/standings.types";
import { makeMatch } from "../../helpers/match-fixture";

const rowFor = (rows: SnapshotRow[], team_id: string): SnapshotRow => {
  const row = rows.find((r) => r.team_id === team_id);
  if (!row) throw new Error(`No standing row for team ${team_id}`);
  return row;
};

const emptyRow = (team_id: string): SnapshotRow => ({
  team_id,
  season: "2025-2026",
  matches_played: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  goals_for: 0,
  goals_against: 0,
  points: 0,
  is_live: false,
});

describe("computeStandings", () => {
  it("returns one row per participating team for a single match", () => {
    const rows = computeStandings([makeMatch()], []);

    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.team_id)).toEqual(
      expect.arrayContaining(["team-home", "team-away"]),
    );
  });

  it("awards three points to the host on a host win", () => {
    const rows = computeStandings(
      [makeMatch({ host_team_score: 2, guest_team_score: 1 })],
      [],
    );

    expect(rowFor(rows, "team-home")).toEqual({
      ...emptyRow("team-home"),
      matches_played: 1,
      wins: 1,
      goals_for: 2,
      goals_against: 1,
      points: 3,
    });
    expect(rowFor(rows, "team-away")).toEqual({
      ...emptyRow("team-away"),
      matches_played: 1,
      losses: 1,
      goals_for: 1,
      goals_against: 2,
      points: 0,
    });
  });

  it("awards three points to the guest on a guest win", () => {
    const rows = computeStandings(
      [makeMatch({ host_team_score: 0, guest_team_score: 2 })],
      [],
    );

    expect(rowFor(rows, "team-home")).toEqual({
      ...emptyRow("team-home"),
      matches_played: 1,
      losses: 1,
      goals_for: 0,
      goals_against: 2,
      points: 0,
    });
    expect(rowFor(rows, "team-away")).toEqual({
      ...emptyRow("team-away"),
      matches_played: 1,
      wins: 1,
      goals_for: 2,
      goals_against: 0,
      points: 3,
    });
  });

  it("awards one point to each team on a draw", () => {
    const rows = computeStandings(
      [makeMatch({ host_team_score: 2, guest_team_score: 2 })],
      [],
    );

    expect(rowFor(rows, "team-home")).toEqual({
      ...emptyRow("team-home"),
      matches_played: 1,
      draws: 1,
      goals_for: 2,
      goals_against: 2,
      points: 1,
    });
    expect(rowFor(rows, "team-away")).toEqual({
      ...emptyRow("team-away"),
      matches_played: 1,
      draws: 1,
      goals_for: 2,
      goals_against: 2,
      points: 1,
    });
  });

  it("treats both null scores as a 0-0 draw", () => {
    const rows = computeStandings(
      [makeMatch({ host_team_score: null, guest_team_score: null })],
      [],
    );

    for (const team_id of ["team-home", "team-away"]) {
      expect(rowFor(rows, team_id)).toEqual({
        ...emptyRow(team_id),
        matches_played: 1,
        draws: 1,
        points: 1,
      });
    }
  });

  it("treats a single null score as zero and awards the win to the other team", () => {
    const rows = computeStandings(
      [makeMatch({ host_team_score: null, guest_team_score: 3 })],
      [],
    );

    expect(rowFor(rows, "team-home")).toEqual({
      ...emptyRow("team-home"),
      matches_played: 1,
      losses: 1,
      goals_for: 0,
      goals_against: 3,
      points: 0,
    });
    expect(rowFor(rows, "team-away")).toEqual({
      ...emptyRow("team-away"),
      matches_played: 1,
      wins: 1,
      goals_for: 3,
      goals_against: 0,
      points: 3,
    });
  });

  it("aggregates results across multiple matches into one row per team", () => {
    const rows = computeStandings(
      [
        makeMatch({
          id: "m1",
          host_team_id: "team-a",
          guest_team_id: "team-b",
          host_team_score: 2,
          guest_team_score: 0,
        }),
        makeMatch({
          id: "m2",
          host_team_id: "team-a",
          guest_team_id: "team-c",
          host_team_score: 1,
          guest_team_score: 1,
        }),
      ],
      [],
    );

    expect(rows).toHaveLength(3);
    expect(rowFor(rows, "team-a")).toEqual({
      ...emptyRow("team-a"),
      matches_played: 2,
      wins: 1,
      draws: 1,
      goals_for: 3,
      goals_against: 1,
      points: 4,
    });
    expect(rowFor(rows, "team-b")).toEqual({
      ...emptyRow("team-b"),
      matches_played: 1,
      losses: 1,
      goals_for: 0,
      goals_against: 2,
      points: 0,
    });
    expect(rowFor(rows, "team-c")).toEqual({
      ...emptyRow("team-c"),
      matches_played: 1,
      draws: 1,
      goals_for: 1,
      goals_against: 1,
      points: 1,
    });
  });

  it("counts live matches in the totals and flags both teams as live", () => {
    const rows = computeStandings(
      [
        makeMatch({
          id: "finished",
          host_team_id: "team-a",
          guest_team_id: "team-b",
          host_team_score: 2,
          guest_team_score: 1,
        }),
      ],
      [
        makeMatch({
          id: "live",
          host_team_id: "team-a",
          guest_team_id: "team-c",
          status: "LIVE",
          host_team_score: 1,
          guest_team_score: 1,
        }),
      ],
    );

    expect(rows).toHaveLength(3);
    expect(rowFor(rows, "team-a")).toEqual({
      ...emptyRow("team-a"),
      matches_played: 2,
      wins: 1,
      draws: 1,
      goals_for: 3,
      goals_against: 2,
      points: 4,
      is_live: true,
    });
    expect(rowFor(rows, "team-b")).toEqual({
      ...emptyRow("team-b"),
      matches_played: 1,
      losses: 1,
      goals_for: 1,
      goals_against: 2,
      points: 0,
      is_live: false,
    });
    expect(rowFor(rows, "team-c")).toEqual({
      ...emptyRow("team-c"),
      matches_played: 1,
      draws: 1,
      goals_for: 1,
      goals_against: 1,
      points: 1,
      is_live: true,
    });
  });

  it("marks both teams as live when the only match is live", () => {
    const rows = computeStandings(
      [],
      [
        makeMatch({
          status: "LIVE",
          host_team_score: 0,
          guest_team_score: 0,
        }),
      ],
    );

    expect(rowFor(rows, "team-home").is_live).toBe(true);
    expect(rowFor(rows, "team-away").is_live).toBe(true);
    expect(rowFor(rows, "team-home").matches_played).toBe(1);
    expect(rowFor(rows, "team-away").matches_played).toBe(1);
  });

  it("returns an empty array when there are no matches", () => {
    expect(computeStandings([], [])).toEqual([]);
  });
});
