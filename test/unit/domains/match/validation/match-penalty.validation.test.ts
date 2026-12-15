import { describe, expect, it } from "vitest";
import {
  penaltyUnion,
  penaltyUnionPartial,
} from "@domains/match/validation/match-penalty.validation";

const pathsFor = (data: Record<string, unknown>) => {
  const parsed = penaltyUnion.safeParse(data);
  return parsed.success
    ? []
    : parsed.error.issues.map((issue) => issue.path.join("."));
};

describe("penaltyUnion", () => {
  it("requires both penalty scores when got_penalties is true", () => {
    const parsed = penaltyUnion.safeParse({
      got_penalties: true,
      host_penalty_score: 4,
      guest_penalty_score: 3,
    });
    expect(parsed.success).toBe(true);

    expect(
      pathsFor({
        got_penalties: true,
        host_penalty_score: 4,
      }),
    ).toContain("guest_penalty_score");
  });

  it("requires nulls when got_penalties is false", () => {
    expect(penaltyUnion.safeParse({ got_penalties: false }).success).toBe(true);

    expect(
      penaltyUnion.safeParse({
        got_penalties: false,
        host_penalty_score: null,
        guest_penalty_score: null,
      }).success,
    ).toBe(true);

    expect(
      pathsFor({
        got_penalties: false,
        host_penalty_score: 1,
        guest_penalty_score: null,
      }),
    ).toContain("host_penalty_score");
  });
});

describe("penaltyUnionPartial", () => {
  it.each([
    {},
    { got_penalties: true, host_penalty_score: 4, guest_penalty_score: 3 },
    { got_penalties: false, host_penalty_score: null, guest_penalty_score: null },
  ])("accepts partial data with undefined fields (%j)", (data) => {
    expect(penaltyUnionPartial.safeParse(data).success).toBe(true);
  });
});
