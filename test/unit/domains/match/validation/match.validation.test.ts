import { describe, expect, it } from "vitest";
import { Competitions, Match_status } from "@generated/prisma";
import {
  createMatchValidation,
  updateMatchValidation,
} from "@domains/match/validation/match.validation";

const HOST_CUID = "clx1234567890abcdefghij";
const GUEST_CUID = "clx1234567890abcdefghik";

const validCreatePayload = () => ({
  season: "2025-2026",
  round: 1,
  stadium: "Test Stadium",
  host_team_id: HOST_CUID,
  guest_team_id: GUEST_CUID,
  match_time: "2025-09-01T18:00:00.000Z",
  competition: Competitions.LEAGUE,
  got_extra_time: false,
  got_penalties: false,
  host_penalty_score: null,
  guest_penalty_score: null,
  status: Match_status.SCHEDULED,
  host_team_score: null,
  guest_team_score: null,
});

describe("createMatchValidation", () => {
  it("parses a full valid payload", () => {
    const parsed = createMatchValidation.safeParse(validCreatePayload());

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.round).toBe(1);
    expect(parsed.data.stadium).toBe("Test Stadium");
    expect(parsed.data.competition).toBe(Competitions.LEAGUE);
    expect(parsed.data.status).toBe(Match_status.SCHEDULED);
    // The leaf `matchBase` schema owns the Date transform; see
    // match-base.validation.test.ts. The composed intersection is asserted only
    // for accepting the payload (PR 2 notes).
    expect(parsed.data.match_time).toBeDefined();
  });

  it("rejects identical host and guest teams", () => {
    const parsed = createMatchValidation.safeParse({
      ...validCreatePayload(),
      guest_team_id: HOST_CUID,
    });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    const paths = parsed.error.issues.map((issue) => issue.path.join("."));
    expect(paths).toContain("host_team_id");
    expect(paths).toContain("guest_team_id");
  });
});

describe("updateMatchValidation", () => {
  it("rejects an empty update", () => {
    const parsed = updateMatchValidation.safeParse({});

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.message)).toContain(
      "At least one field must be provided",
    );
  });

  it("accepts an update with a single field", () => {
    const parsed = updateMatchValidation.safeParse({ stadium: "New Stadium" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data).toEqual({ stadium: "New Stadium" });
  });
});
