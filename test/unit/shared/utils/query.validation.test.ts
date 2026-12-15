import { describe, expect, it } from "vitest";
import {
  competitionValidation,
  dateValidation,
  intervalValidation,
  leagueSeasonValidation,
  matchStatusValidation,
  paginationValidation,
  playerNameValidation,
  positionValidation,
  roundValidation,
  seasonValidation,
} from "@shared/utils/query.validation";

describe("paginationValidation", () => {
  it("defaults page to 1 and limit to 10 when nothing is provided", () => {
    const parsed = paginationValidation.safeParse({});

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data).toEqual({ page: 1, limit: 10 });
  });

  it("coerces numeric strings", () => {
    const parsed = paginationValidation.safeParse({ page: "2", limit: "25" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data).toEqual({ page: 2, limit: 25 });
  });

  it("accepts limit 50 as the upper boundary", () => {
    expect(paginationValidation.safeParse({ limit: 50 }).success).toBe(true);
  });

  it("rejects limit above 50", () => {
    const parsed = paginationValidation.safeParse({ limit: 51 });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "limit",
    );
  });

  it("rejects page below 1", () => {
    const parsed = paginationValidation.safeParse({ page: 0 });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "page",
    );
  });
});

describe("seasonValidation", () => {
  it("accepts the YYYY-YYYY format", () => {
    expect(seasonValidation.safeParse({ season: "2025-2026" }).success).toBe(
      true,
    );
  });

  it("rejects a season that does not match YYYY-YYYY", () => {
    const parsed = seasonValidation.safeParse({ season: "2025/2026" });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "season",
    );
  });
});

describe("leagueSeasonValidation", () => {
  it("accepts a missing season", () => {
    expect(leagueSeasonValidation.safeParse({}).success).toBe(true);
  });

  it("still validates a provided season", () => {
    expect(
      leagueSeasonValidation.safeParse({ season: "2025-2026" }).success,
    ).toBe(true);
    expect(leagueSeasonValidation.safeParse({ season: "bad" }).success).toBe(
      false,
    );
  });
});

describe("roundValidation", () => {
  it("coerces a numeric string", () => {
    const parsed = roundValidation.safeParse({ round: "3" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.round).toBe(3);
  });

  it("rejects a round lower than 1", () => {
    const parsed = roundValidation.safeParse({ round: 0 });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "round",
    );
  });

  it("rejects a non-numeric round", () => {
    expect(roundValidation.safeParse({ round: "abc" }).success).toBe(false);
  });
});

describe("positionValidation", () => {
  it("uppercases and accepts a valid position", () => {
    const parsed = positionValidation.safeParse({ position: "st" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.position).toBe("ST");
  });

  it("rejects an unknown position", () => {
    expect(positionValidation.safeParse({ position: "xx" }).success).toBe(false);
  });
});

describe("matchStatusValidation", () => {
  it("uppercases and accepts a valid status", () => {
    const parsed = matchStatusValidation.safeParse({ status: "live" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.status).toBe("LIVE");
  });

  it("rejects an unknown status", () => {
    expect(matchStatusValidation.safeParse({ status: "done" }).success).toBe(
      false,
    );
  });
});

describe("competitionValidation", () => {
  it("uppercases and accepts a valid competition", () => {
    const parsed = competitionValidation.safeParse({ competition: "cup" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.competition).toBe("CUP");
  });

  it("rejects an unknown competition", () => {
    expect(
      competitionValidation.safeParse({ competition: "friendly" }).success,
    ).toBe(false);
  });
});

describe("intervalValidation", () => {
  it.each(["5d", "2m", "1y"])("accepts the period %s", (period) => {
    expect(intervalValidation.safeParse({ period }).success).toBe(true);
  });

  it("lowercases an uppercase unit", () => {
    const parsed = intervalValidation.safeParse({ period: "5D" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.period).toBe("5d");
  });

  it("rejects an invalid unit", () => {
    const parsed = intervalValidation.safeParse({ period: "5w" });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "period",
    );
  });

  it("rejects a period without digits", () => {
    expect(intervalValidation.safeParse({ period: "d" }).success).toBe(false);
  });
});

describe("playerNameValidation", () => {
  it("accepts a first name on its own", () => {
    expect(playerNameValidation.safeParse({ f_name: "Al" }).success).toBe(true);
  });

  it("accepts a last name on its own", () => {
    expect(playerNameValidation.safeParse({ l_name: "Bo" }).success).toBe(true);
  });

  it("rejects an empty object", () => {
    const parsed = playerNameValidation.safeParse({});

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.message)).toContain(
      "At least one name last or first is required",
    );
  });
});

describe("dateValidation", () => {
  it("parses an ISO string into a Date", () => {
    const parsed = dateValidation.safeParse({
      date: "2025-09-01T18:00:00.000Z",
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.date).toBeInstanceOf(Date);
    expect(parsed.data.date.toISOString()).toBe("2025-09-01T18:00:00.000Z");
  });

  it("rejects garbage", () => {
    expect(dateValidation.safeParse({ date: "not-a-date" }).success).toBe(false);
  });
});
