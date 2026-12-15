import { describe, expect, it } from "vitest";
import { Competitions } from "@generated/prisma";
import { matchBase } from "@domains/match/validation/match-base.validation";

const VALID_CUID = "clx1234567890abcdefghij";
const OTHER_CUID = "clx1234567890abcdefghik";

const validBase = () => ({
  season: "2025-2026",
  round: 1,
  stadium: "Test Stadium",
  host_team_id: VALID_CUID,
  guest_team_id: OTHER_CUID,
  match_time: "2025-09-01T18:00:00.000Z",
  competition: Competitions.LEAGUE,
  got_extra_time: false,
});

const issuesFor = (overrides: Record<string, unknown> = {}) => {
  const parsed = matchBase.safeParse({ ...validBase(), ...overrides });
  return parsed.success ? [] : parsed.error.issues;
};

const pathsOf = (overrides: Record<string, unknown> = {}) =>
  issuesFor(overrides).map((issue) => issue.path.join("."));

describe("matchBase", () => {
  it("parses a valid payload and transforms match_time to a Date", () => {
    const parsed = matchBase.safeParse(validBase());

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.match_time).toBeInstanceOf(Date);
    expect(parsed.data.match_time.toISOString()).toBe(
      "2025-09-01T18:00:00.000Z",
    );
    expect(parsed.data.round).toBe(1);
    expect(parsed.data.competition).toBe(Competitions.LEAGUE);
  });

  it("rejects a season whose end year is not start + 1", () => {
    const issues = issuesFor({ season: "2025-2027" });

    expect(pathsOf({ season: "2025-2027" })).toContain("season");
    expect(issues.map((issue) => issue.message)).toContain(
      "Season end year must be exactly 1 year after start year",
    );
  });

  it("enforces the YYYY-YYYY season format", () => {
    expect(pathsOf({ season: "2025/2026" })).toContain("season");
  });

  it("rejects a round lower than 1", () => {
    expect(pathsOf({ round: 0 })).toContain("round");
  });

  it("rejects a stadium shorter than 3 characters", () => {
    expect(pathsOf({ stadium: "ab" })).toContain("stadium");
  });

  it("rejects unknown keys because the object is strict", () => {
    const parsed = matchBase.safeParse({ ...validBase(), unknown: true });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "unrecognized_keys",
          keys: ["unknown"],
        }),
      ]),
    );
  });
});
