import { describe, expect, it } from "vitest";
import { dateSchema } from "@shared/utils/date.schema";

describe("dateSchema", () => {
  it("accepts a Date unchanged", () => {
    const value = new Date("2025-09-01T18:00:00.000Z");
    const parsed = dateSchema.safeParse(value);

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data).toBe(value);
  });

  it("parses an ISO string", () => {
    const parsed = dateSchema.safeParse("2025-09-01T18:00:00.000Z");

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data).toBeInstanceOf(Date);
    expect(parsed.data.toISOString()).toBe("2025-09-01T18:00:00.000Z");
  });

  it("parses an epoch number", () => {
    const parsed = dateSchema.safeParse(0);

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data).toBeInstanceOf(Date);
    expect(parsed.data.getTime()).toBe(0);
  });

  it("rejects garbage", () => {
    expect(dateSchema.safeParse("not-a-date").success).toBe(false);
  });

  it("rejects undefined", () => {
    expect(dateSchema.safeParse(undefined).success).toBe(false);
  });
});
