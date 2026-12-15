import { describe, expect, it } from "vitest";
import { Match_status } from "@generated/prisma";
import {
  scoreRefinement,
  scoreRefinementPartial,
} from "@domains/match/validation/match-score.validation";

const pathsFor = (
  schema: typeof scoreRefinement,
  data: Record<string, unknown>,
) => {
  const parsed = schema.safeParse(data);
  return parsed.success
    ? []
    : parsed.error.issues.map((issue) => issue.path.join("."));
};

describe("scoreRefinement", () => {
  it.each([
    [0, 0],
    [2, 1],
  ])(
    "requires both integer scores >= 0 for FINISHED (%i - %i)",
    (host, guest) => {
      const parsed = scoreRefinement.safeParse({
        status: Match_status.FINISHED,
        host_team_score: host,
        guest_team_score: guest,
      });

      expect(parsed.success).toBe(true);
    },
  );

  it.each([-1, 1.5])(
    "rejects a FINISHED score of %s because it is not an integer >= 0",
    (score) => {
      expect(
        pathsFor(scoreRefinement, {
          status: Match_status.FINISHED,
          host_team_score: score,
          guest_team_score: 0,
        }),
      ).toContain("host_team_score");
    },
  );

  it("rejects a FINISHED match missing one score", () => {
    expect(
      pathsFor(scoreRefinement, {
        status: Match_status.FINISHED,
        host_team_score: 1,
      }),
    ).toContain("guest_team_score");
  });

  it("allows only null scores on a SCHEDULED match", () => {
    const parsed = scoreRefinement.safeParse({
      status: Match_status.SCHEDULED,
      host_team_score: null,
      guest_team_score: null,
    });

    expect(parsed.success).toBe(true);
    expect(
      pathsFor(scoreRefinement, {
        status: Match_status.SCHEDULED,
        host_team_score: 1,
        guest_team_score: null,
      }),
    ).toContain("host_team_score");
  });

  it.each([
    { status: Match_status.LIVE },
    { status: Match_status.LIVE, host_team_score: null },
    { status: Match_status.LIVE, host_team_score: 2, guest_team_score: null },
  ])("allows nullable or optional scores on a LIVE match", (data) => {
    expect(scoreRefinement.safeParse(data).success).toBe(true);
  });
});

describe("scoreRefinementPartial", () => {
  it("accepts an empty object", () => {
    expect(scoreRefinementPartial.safeParse({}).success).toBe(true);
  });

  it("accepts a partial update with only one score", () => {
    const parsed = scoreRefinementPartial.safeParse({
      status: Match_status.FINISHED,
      host_team_score: 3,
    });

    expect(parsed.success).toBe(true);
  });
});
