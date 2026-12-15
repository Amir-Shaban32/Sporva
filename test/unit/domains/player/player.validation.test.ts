import { describe, expect, it } from "vitest";
import { Positions } from "@generated/prisma";
import {
  createPlayerValidation,
  updatePlayerValidation,
} from "@domains/player/player.validation";

const VALID_CUID = "clx1234567890abcdefghij";

const validPlayer = (overrides: Record<string, unknown> = {}) => ({
  last_name: "Doe",
  birth_date: "1990-01-01",
  nationality: "Angolan",
  jersey_number: 10,
  position: Positions.ST,
  joined_date: "2020-01-01",
  team_id: VALID_CUID,
  is_retired: false,
  ...overrides,
});

describe("createPlayerValidation", () => {
  it("accepts a valid active player", () => {
    expect(createPlayerValidation.safeParse(validPlayer()).success).toBe(true);
  });

  it("accepts a retired player with a retirement date", () => {
    expect(
      createPlayerValidation.safeParse(
        validPlayer({ is_retired: true, retired_date: "2024-01-01" }),
      ).success,
    ).toBe(true);
  });

  it("rejects a retired_date when is_retired is false", () => {
    const parsed = createPlayerValidation.safeParse(
      validPlayer({ is_retired: false, retired_date: "2024-01-01" }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "retired_date",
    );
  });

  it.each([1, 99])("accepts the jersey number boundary %i", (jersey) => {
    expect(
      createPlayerValidation.safeParse(validPlayer({ jersey_number: jersey }))
        .success,
    ).toBe(true);
  });

  it.each([0, 100])("rejects the out-of-range jersey number %i", (jersey) => {
    const parsed = createPlayerValidation.safeParse(
      validPlayer({ jersey_number: jersey }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "jersey_number",
    );
  });
});

describe("updatePlayerValidation", () => {
  it("requires is_retired true when a retired_date is provided", () => {
    const parsed = updatePlayerValidation.safeParse({
      retired_date: "2024-01-01",
    });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.message)).toContain(
      "retired_date must be null when player is not retired",
    );
  });

  it("accepts a retired_date together with is_retired true", () => {
    expect(
      updatePlayerValidation.safeParse({
        retired_date: "2024-01-01",
        is_retired: true,
      }).success,
    ).toBe(true);
  });

  it("accepts a partial update", () => {
    expect(
      updatePlayerValidation.safeParse({ last_name: "Smith" }).success,
    ).toBe(true);
  });
});
