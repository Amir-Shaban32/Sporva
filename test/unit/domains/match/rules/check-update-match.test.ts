import { describe, expect, it } from "vitest";
import { Competitions, Match_status } from "@generated/prisma";
import type { Prisma } from "@generated/prisma";
import { checkValidUpdateMatch } from "@domains/match/rules/check-update-match";
import {
  BadRequestError,
  ConflictError,
  UnprocessableEntityError,
} from "@shared/errors/app-error";
import { makeMatch } from "../../../helpers/match-fixture";

const captureError = (fn: () => void): unknown => {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
};

describe("checkValidUpdateMatch", () => {
  it("rejects the same host and guest team taken from the match itself", () => {
    const match = makeMatch({
      host_team_id: "team-same",
      guest_team_id: "team-same",
      status: Match_status.SCHEDULED,
    });

    const error = captureError(() => checkValidUpdateMatch({}, match));

    expect(error).toBeInstanceOf(BadRequestError);
    expect(error).toHaveProperty(
      "message",
      "Host and guest team cannot be the same",
    );
  });

  it("rejects the same team provided through guest_team.connect.id", () => {
    const match = makeMatch({
      host_team_id: "team-home",
      guest_team_id: "team-away",
      status: Match_status.SCHEDULED,
    });
    const data: Prisma.MatchesUpdateInput = {
      guest_team: { connect: { id: "team-home" } },
    };

    const error = captureError(() => checkValidUpdateMatch(data, match));

    expect(error).toBeInstanceOf(BadRequestError);
    expect(error).toHaveProperty(
      "message",
      "Host and guest team cannot be the same",
    );
  });

  it.each([
    Match_status.SCHEDULED,
    Match_status.POSTPONED,
    Match_status.CANCELLED,
  ])("rejects a score on a %s match with ConflictError", (status) => {
    const match = makeMatch({
      status,
      host_team_score: null,
      guest_team_score: null,
    });

    const error = captureError(() =>
      checkValidUpdateMatch({ host_team_score: 2 }, match),
    );

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toHaveProperty(
      "message",
      `Score can only be set on LIVE or FINISHED matches. Current status: ${status}`,
    );
  });

  it.each([
    { field: "got_extra_time", data: { got_extra_time: true } },
    { field: "got_penalties", data: { got_penalties: true } },
  ])("rejects $field on a LEAGUE match with ConflictError", ({ data }) => {
    const match = makeMatch({
      competition: Competitions.LEAGUE,
      status: Match_status.LIVE,
      host_team_score: 1,
      guest_team_score: 1,
    });

    const error = captureError(() => checkValidUpdateMatch(data, match));

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toHaveProperty(
      "message",
      "This match in LEAGUE You Can't set extra time or penalties",
    );
  });

  it("rejects extra time when the status is not LIVE or FINISHED", () => {
    const match = makeMatch({
      competition: Competitions.CUP,
      status: Match_status.SCHEDULED,
      host_team_score: null,
      guest_team_score: null,
    });

    const error = captureError(() =>
      checkValidUpdateMatch({ got_extra_time: true }, match),
    );

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toHaveProperty(
      "message",
      "Extra time can only be set on LIVE or FINISHED matches. Current status: SCHEDULED",
    );
  });

  it("rejects penalties when the scores are not equal", () => {
    const match = makeMatch({
      competition: Competitions.CUP,
      status: Match_status.LIVE,
      host_team_score: 1,
      guest_team_score: 2,
    });

    const error = captureError(() =>
      checkValidUpdateMatch({ got_penalties: true }, match),
    );

    expect(error).toBeInstanceOf(UnprocessableEntityError);
    expect(error).toHaveProperty(
      "message",
      "Penalties can only be set when scores are equal",
    );
  });

  it("allows penalties on a LIVE match with equal scores", () => {
    const match = makeMatch({
      competition: Competitions.CUP,
      status: Match_status.LIVE,
      host_team_score: 1,
      guest_team_score: 1,
    });

    expect(
      captureError(() =>
        checkValidUpdateMatch({ got_penalties: true }, match),
      ),
    ).toBeUndefined();
  });

  it("still rejects an explicit score of 0 on a SCHEDULED match", () => {
    const match = makeMatch({
      status: Match_status.SCHEDULED,
      host_team_score: null,
      guest_team_score: null,
    });

    const error = captureError(() =>
      checkValidUpdateMatch({ host_team_score: 0 }, match),
    );

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toHaveProperty(
      "message",
      "Score can only be set on LIVE or FINISHED matches. Current status: SCHEDULED",
    );
  });
});
