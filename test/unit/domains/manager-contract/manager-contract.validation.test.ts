import { describe, expect, it } from "vitest";
import { createManagerContractValidation } from "@domains/manager-contract/manager-contract.validation";

const VALID_CUID = "clx1234567890abcdefghij";
const OTHER_CUID = "clx1234567890abcdefghik";

const validContract = (overrides: Record<string, unknown> = {}) => ({
  manager_id: VALID_CUID,
  team_id: OTHER_CUID,
  start_date: "2024-01-01",
  end_date: "2025-01-01",
  annual_salary: 1000,
  ...overrides,
});

const issuesFor = (data: Record<string, unknown>) => {
  const parsed = createManagerContractValidation.safeParse(data);
  return parsed.success ? [] : parsed.error.issues;
};

describe("createManagerContractValidation", () => {
  it("accepts a valid contract and transforms the dates", () => {
    const parsed = createManagerContractValidation.safeParse(validContract());

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.start_date).toBeInstanceOf(Date);
    expect(parsed.data.end_date).toBeInstanceOf(Date);
  });

  it("rejects the same start and end date on the end_date path", () => {
    const issues = issuesFor(validContract({ end_date: "2024-01-01" }));

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["end_date"],
          message: "End date must be after start date",
        }),
      ]),
    );
  });

  it("rejects an end date before the start date", () => {
    const issues = issuesFor(validContract({ end_date: "2023-12-31" }));

    expect(issues.map((issue) => issue.path.join("."))).toContain("end_date");
  });

  it("rejects a salary of 0", () => {
    const issues = issuesFor(validContract({ annual_salary: 0 }));

    expect(issues.map((issue) => issue.path.join("."))).toContain(
      "annual_salary",
    );
  });

  it("rejects a negative salary", () => {
    expect(
      issuesFor(validContract({ annual_salary: -100 })).map((issue) =>
        issue.path.join("."),
      ),
    ).toContain("annual_salary");
  });
});
