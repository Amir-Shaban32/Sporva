import { describe, expect, it } from "vitest";
import { Competitions, Match_status } from "@generated/prisma";
import { checkValidRecordResult } from "@domains/match/rules/check-valid-result";
import { BadRequestError, ConflictError } from "@shared/errors/app-error";
import { makeMatch } from "../../../helpers/match-fixture";

const captureError = (fn: () => void): unknown => {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
};

describe("checkValidRecordResult", () => {
  it("rejects a non-LEAGUE competition with BadRequestError", () => {
    const match = makeMatch({
      competition: Competitions.CUP,
      status: Match_status.LIVE,
    });

    const error = captureError(() => checkValidRecordResult(match));

    expect(error).toBeInstanceOf(BadRequestError);
    expect(error).toHaveProperty(
      "message",
      "To edit League standing the match must be in LEAGUE",
    );
  });

  it("rejects an already FINISHED match with ConflictError", () => {
    const match = makeMatch({
      competition: Competitions.LEAGUE,
      status: Match_status.FINISHED,
    });

    const error = captureError(() => checkValidRecordResult(match));

    expect(error).toBeInstanceOf(ConflictError);
    expect(error).toHaveProperty("message", "This match already handled!");
  });

  it.each([Match_status.LIVE, Match_status.SCHEDULED])(
    "allows a LEAGUE match with status %s",
    (status) => {
      const match = makeMatch({ competition: Competitions.LEAGUE, status });

      expect(captureError(() => checkValidRecordResult(match))).toBeUndefined();
    },
  );
});
