import { describe, expect, it } from "vitest";
import { User_Role } from "@generated/prisma";
import {
  createUserValidation,
  updateUserValidation,
} from "@domains/user/user.validation";

const VALID_PASSWORD = "Abcdef1!";

const validUser = (overrides: Record<string, unknown> = {}) => ({
  username: "user",
  email: "user@example.com",
  password: VALID_PASSWORD,
  ...overrides,
});

describe("createUserValidation", () => {
  it("accepts a valid user without a role", () => {
    expect(createUserValidation.safeParse(validUser()).success).toBe(true);
  });

  it("accepts the allowed roles", () => {
    expect(
      createUserValidation.safeParse(validUser({ role: User_Role.USER })).success,
    ).toBe(true);
    expect(
      createUserValidation.safeParse(validUser({ role: User_Role.ADMIN }))
        .success,
    ).toBe(true);
  });

  it("rejects a role outside the enum", () => {
    const parsed = createUserValidation.safeParse(validUser({ role: "OWNER" }));

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "role",
    );
  });
});

describe("updateUserValidation", () => {
  it("rejects an empty update", () => {
    const parsed = updateUserValidation.safeParse({});

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.message)).toContain(
      "At least one field must be provided",
    );
  });

  it("accepts an update with a single field", () => {
    expect(updateUserValidation.safeParse({ username: "other" }).success).toBe(
      true,
    );
  });
});
