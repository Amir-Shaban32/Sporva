import { describe, expect, it } from "vitest";
import { retirementSchema } from "@shared/utils/retirement.schema";

describe("retirementSchema", () => {
  it("accepts is_retired false with no date", () => {
    expect(retirementSchema.safeParse({ is_retired: false }).success).toBe(true);
  });

  it("accepts is_retired false with a null date", () => {
    expect(
      retirementSchema.safeParse({ is_retired: false, retired_date: null })
        .success,
    ).toBe(true);
  });

  it("rejects a retired_date when is_retired is false", () => {
    const parsed = retirementSchema.safeParse({
      is_retired: false,
      retired_date: "2024-01-01",
    });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "retired_date",
    );
  });

  it("accepts is_retired true with a retirement date", () => {
    expect(
      retirementSchema.safeParse({
        is_retired: true,
        retired_date: "2024-01-01",
      }).success,
    ).toBe(true);
  });
});
