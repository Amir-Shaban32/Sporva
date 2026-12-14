import { Competitions, Match_status } from "@generated/prisma";
import { IMatch } from "@domains/match/match.types";

export function makeMatch(overrides: Partial<IMatch> = {}): IMatch {
  return {
    id: "match-1",
    season: "2025-2026",
    round: 1,
    stadium: "Test Stadium",
    host_team_id: "team-home",
    guest_team_id: "team-away",
    match_time: new Date("2025-09-01T18:00:00.000Z"),
    competition: Competitions.LEAGUE,
    status: Match_status.FINISHED,
    host_team_score: 0,
    guest_team_score: 0,
    got_extra_time: false,
    got_penalties: false,
    host_penalty_score: null,
    guest_penalty_score: null,
    created_at: new Date("2025-08-01T00:00:00.000Z"),
    updated_at: new Date("2025-08-01T00:00:00.000Z"),
    ...overrides,
  };
}
