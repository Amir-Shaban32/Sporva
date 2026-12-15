import { describe, expect, it } from "vitest";
import {
  createRefereeValidation,
  updateRefereeValidation,
} from "@domains/referee/referee.validation";

const validReferee = (overrides: Record<string, unknown> = {}) => ({
  last_name: "Doe",
  birth_date: "1980-01-01",
  nationality: "Angolan",
  is_retired: false,
  ...overrides,
});

describe("createRefereeValidation", () => {
  it("accepts a valid active referee", () => {
    expect(createRefereeValidation.safeParse(validReferee()).success).toBe(true);
  });

  it("accepts a retired referee with a retirement date", () => {
    expect(
      createRefereeValidation.safeParse(
        validReferee({ is_retired: true, retired_date: "2024-01-01" }),
      ).success,
    ).toBe(true);
  });

  it("enforces a minimum nationality length of 4", () => {
    const parsed = createRefereeValidation.safeParse(
      validReferee({ nationality: "abc" }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "nationality",
    );
  });

  it("rejects a retired_date when is_retired is false", () => {
    expect(
      createRefereeValidation.safeParse(
        validReferee({ is_retired: false, retired_date: "2024-01-01" }),
      ).success,
    ).toBe(false);
  });
});

describe("updateRefereeValidation", () => {
  it("rejects an empty update", () => {
    expect(updateRefereeValidation.safeParse({}).success).toBe(false);
  });
});
