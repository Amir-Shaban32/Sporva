import { afterEach, describe, expect, it, vi } from "vitest";
import { handleSeason } from "@shared/utils/handle-season";

describe("handleSeason", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the provided season unchanged", () => {
    expect(handleSeason("2020-2021")).toBe("2020-2021");
  });

  it("defaults to the current year and the following year when omitted", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-15T12:00:00.000Z"));

    expect(handleSeason()).toBe("2026-2027");
  });

  it("computes the default season from whichever year is current", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-03-01T12:00:00.000Z"));

    expect(handleSeason()).toBe("2024-2025");
  });
});
