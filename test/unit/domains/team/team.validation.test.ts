import { describe, expect, it } from "vitest";
import {
  createTeamValidation,
  updateTeamValidation,
} from "@domains/team/team.validation";

const CURRENT_YEAR = new Date().getFullYear();

const validTeam = (overrides: Record<string, unknown> = {}) => ({
  name: "Alpha FC",
  founded_year: 1900,
  city: "Luanda",
  stadium: "Main Stadium",
  ...overrides,
});

const pathsFor = (data: Record<string, unknown>) => {
  const parsed = createTeamValidation.safeParse(data);
  return parsed.success
    ? []
    : parsed.error.issues.map((issue) => issue.path.join("."));
};

describe("createTeamValidation", () => {
  it("accepts a valid team", () => {
    expect(createTeamValidation.safeParse(validTeam()).success).toBe(true);
  });

  it("enforces a minimum name length of 4", () => {
    expect(createTeamValidation.safeParse(validTeam({ name: "Abc" })).success).toBe(
      false,
    );
    expect(createTeamValidation.safeParse(validTeam({ name: "Abcd" })).success).toBe(
      true,
    );
  });

  it("rejects a founding year before 1857", () => {
    expect(pathsFor(validTeam({ founded_year: 1856 }))).toContain(
      "founded_year",
    );
  });

  it("rejects a founding year after the current year", () => {
    expect(pathsFor(validTeam({ founded_year: CURRENT_YEAR + 1 }))).toContain(
      "founded_year",
    );
  });

  it("accepts the 1857 and current-year boundaries", () => {
    expect(
      createTeamValidation.safeParse(validTeam({ founded_year: 1857 })).success,
    ).toBe(true);
    expect(
      createTeamValidation.safeParse(validTeam({ founded_year: CURRENT_YEAR }))
        .success,
    ).toBe(true);
  });
});

describe("updateTeamValidation", () => {
  it("rejects an empty update", () => {
    expect(updateTeamValidation.safeParse({}).success).toBe(false);
  });
});
