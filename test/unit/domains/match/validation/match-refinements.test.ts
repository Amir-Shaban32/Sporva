import { describe, expect, it } from "vitest";
import { z } from "zod";
import { Competitions, Match_status } from "@generated/prisma";
import {
  teamIdRefinement,
  extraTimeAndPenaltyRefinement,
} from "@domains/match/validation/match-refinements";
import type { ExtraTimeAndPenalty } from "@domains/match/match.types";

type CollectedIssue = { path?: (string | number)[]; message?: string };

const collect = (add: (ctx: z.RefinementCtx) => void): CollectedIssue[] => {
  const issues: CollectedIssue[] = [];
  const ctx = {
    addIssue: (issue: CollectedIssue) => issues.push(issue),
  } as unknown as z.RefinementCtx;
  add(ctx);
  return issues;
};

const pathsOf = (issues: CollectedIssue[]) =>
  issues.map((issue) => issue.path?.join("."));

const extraData = (
  overrides: Partial<ExtraTimeAndPenalty> = {},
): ExtraTimeAndPenalty => ({
  competition: Competitions.CUP,
  status: Match_status.LIVE,
  host_team_score: 1,
  guest_team_score: 1,
  got_extra_time: false,
  got_penalties: false,
  ...overrides,
});

describe("teamIdRefinement", () => {
  it("reports one issue per side when host and guest are the same team", () => {
    const issues = collect((ctx) =>
      teamIdRefinement({ host_team_id: "team-1", guest_team_id: "team-1" }, ctx),
    );

    expect(issues).toHaveLength(2);
    expect(pathsOf(issues)).toEqual(["host_team_id", "guest_team_id"]);
    expect(issues.map((issue) => issue.message)).toEqual([
      "Host and guest team cannot be the same",
      "Host and guest team cannot be the same",
    ]);
  });
});

describe("extraTimeAndPenaltyRefinement", () => {
  it("adds no issue for valid extra time data", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(extraData(), ctx),
    );

    expect(issues).toEqual([]);
  });

  it("rejects extra time on a LEAGUE match", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(
        extraData({
          competition: Competitions.LEAGUE,
          got_extra_time: true,
        }),
        ctx,
      ),
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toHaveProperty("message", "League matches cannot have extra time");
    expect(pathsOf(issues)).toEqual(["got_extra_time"]);
  });

  it("rejects penalties on a LEAGUE match", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(
        extraData({
          competition: Competitions.LEAGUE,
          got_penalties: true,
        }),
        ctx,
      ),
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toHaveProperty("message", "League matches cannot have penalties");
    expect(pathsOf(issues)).toEqual(["got_penalties"]);
  });

  it("rejects extra time without scores", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(
        extraData({
          got_extra_time: true,
          host_team_score: undefined,
          guest_team_score: undefined,
        }),
        ctx,
      ),
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toHaveProperty(
      "message",
      "Scores must be provided when extra time is set",
    );
    expect(pathsOf(issues)).toEqual(["got_extra_time"]);
  });

  it("rejects extra time when the scores are not equal", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(
        extraData({ got_extra_time: true, host_team_score: 1, guest_team_score: 2 }),
        ctx,
      ),
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toHaveProperty(
      "message",
      "Extra Time can only be set when scores are equal",
    );
    expect(pathsOf(issues)).toEqual(["got_extra_time"]);
  });

  it("rejects penalties when the scores are not equal", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(
        extraData({ got_penalties: true, host_team_score: 1, guest_team_score: 2 }),
        ctx,
      ),
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toHaveProperty(
      "message",
      "Penalties can only be set when scores are equal",
    );
    expect(pathsOf(issues)).toEqual(["got_penalties"]);
  });

  it("rejects changes on a CANCELLED match", () => {
    const issues = collect((ctx) =>
      extraTimeAndPenaltyRefinement(
        extraData({
          status: Match_status.CANCELLED,
          host_team_score: 1,
          guest_team_score: null,
        }),
        ctx,
      ),
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]).toHaveProperty(
      "message",
      "Match is CANCELLED. You can't do changes",
    );
  });
});
