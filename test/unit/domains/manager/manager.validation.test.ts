import { describe, expect, it } from "vitest";
import {
  createManagerValidation,
  updateManagerValidation,
} from "@domains/manager/manager.validation";

const validManager = (overrides: Record<string, unknown> = {}) => ({
  last_name: "Doe",
  birth_date: "1970-01-01",
  nationality: "Angolan",
  is_retired: false,
  ...overrides,
});

describe("createManagerValidation", () => {
  it("accepts a valid active manager", () => {
    expect(createManagerValidation.safeParse(validManager()).success).toBe(true);
  });

  it("accepts a retired manager with a retirement date", () => {
    expect(
      createManagerValidation.safeParse(
        validManager({ is_retired: true, retired_date: "2024-01-01" }),
      ).success,
    ).toBe(true);
  });

  it("rejects a retired_date when is_retired is false", () => {
    const parsed = createManagerValidation.safeParse(
      validManager({ is_retired: false, retired_date: "2024-01-01" }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "retired_date",
    );
  });
});

describe("updateManagerValidation", () => {
  it("rejects a retired_date without is_retired true", () => {
    expect(
      updateManagerValidation.safeParse({ retired_date: "2024-01-01" }).success,
    ).toBe(false);
  });

  it("accepts a retired_date together with is_retired true", () => {
    expect(
      updateManagerValidation.safeParse({
        retired_date: "2024-01-01",
        is_retired: true,
      }).success,
    ).toBe(true);
  });

  it("rejects an empty update", () => {
    expect(updateManagerValidation.safeParse({}).success).toBe(false);
  });
});
