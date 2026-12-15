import { describe, expect, it } from "vitest";
import {
  loginValidation,
  registerValidation,
} from "@domains/auth/auth.validation";

const VALID_PASSWORD = "Abcdef1!";

const validRegister = (overrides: Record<string, unknown> = {}) => ({
  username: "user",
  email: "user@example.com",
  password: VALID_PASSWORD,
  confirmPassword: VALID_PASSWORD,
  ...overrides,
});

describe("registerValidation", () => {
  it("parses a valid registration payload", () => {
    expect(registerValidation.safeParse(validRegister()).success).toBe(true);
  });

  it.each([
    ["length", "Ab1!"],
    ["lowercase", "ABCDEF1!"],
    ["uppercase", "abcdef1!"],
    ["digit", "Abcdefg!"],
    ["special character", "Abcdefg1"],
  ])("rejects a password missing a %s rule", (_rule, password) => {
    const parsed = registerValidation.safeParse(
      validRegister({ password, confirmPassword: password }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "password",
    );
  });

  it("reports a confirmPassword mismatch on the confirmPassword path", () => {
    const parsed = registerValidation.safeParse(
      validRegister({ confirmPassword: "Abcdef2!" }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["confirmPassword"],
          message: "Passwords don't match",
        }),
      ]),
    );
  });
});

describe("loginValidation", () => {
  it("parses a valid login payload", () => {
    expect(
      loginValidation.safeParse({
        username: "user",
        password: VALID_PASSWORD,
      }).success,
    ).toBe(true);
  });

  it("rejects extra keys because the object is strict", () => {
    const parsed = loginValidation.safeParse({
      username: "user",
      password: VALID_PASSWORD,
      extra: true,
    });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "unrecognized_keys",
          keys: ["extra"],
        }),
      ]),
    );
  });
});
