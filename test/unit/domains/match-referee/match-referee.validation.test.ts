import { describe, expect, it } from "vitest";
import { Referee_role } from "@generated/prisma";
import {
  createMatchRefereeValidation,
  updateMatchRefereeValidation,
} from "@domains/match-referee/match-referee.validation";

const VALID_CUID = "clx1234567890abcdefghij";
const OTHER_CUID = "clx1234567890abcdefghik";

const validAssignment = (overrides: Record<string, unknown> = {}) => ({
  match_id: VALID_CUID,
  referee_id: OTHER_CUID,
  role: Referee_role.MAIN,
  ...overrides,
});

describe("createMatchRefereeValidation", () => {
  it("accepts a valid assignment", () => {
    expect(createMatchRefereeValidation.safeParse(validAssignment()).success).toBe(
      true,
    );
  });

  it.each(Object.values(Referee_role))("accepts the role %s", (role) => {
    expect(
      createMatchRefereeValidation.safeParse(validAssignment({ role })).success,
    ).toBe(true);
  });

  it("rejects a role outside the enum", () => {
    const parsed = createMatchRefereeValidation.safeParse(
      validAssignment({ role: "COACH" }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "role",
    );
  });
});

describe("updateMatchRefereeValidation", () => {
  it("rejects an empty update", () => {
    const parsed = updateMatchRefereeValidation.safeParse({});

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.message)).toContain(
      "At least one field must be provided",
    );
  });

  it("accepts an update with a single field", () => {
    expect(
      updateMatchRefereeValidation.safeParse({ role: Referee_role.VAR }).success,
    ).toBe(true);
  });
});
