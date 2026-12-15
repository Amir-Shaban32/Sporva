import { describe, expect, it } from "vitest";
import { Event_types } from "@generated/prisma";
import { createMatchEventValidation } from "@domains/match-event/match-event.validation";

const VALID_CUID = "clx1234567890abcdefghij";
const OTHER_CUID = "clx1234567890abcdefghik";

const validEvent = (overrides: Record<string, unknown> = {}) => ({
  match_id: VALID_CUID,
  player_id: OTHER_CUID,
  team_id: VALID_CUID,
  event_type: "goal",
  minute: 90,
  ...overrides,
});

describe("createMatchEventValidation", () => {
  it("uppercases the event type", () => {
    const parsed = createMatchEventValidation.safeParse(validEvent());

    expect(parsed.success).toBe(true);
    if (!parsed.success) throw new Error("expected a valid payload");

    expect(parsed.data.event_type).toBe(Event_types.GOAL);
  });

  it("rejects an unknown event type", () => {
    const parsed = createMatchEventValidation.safeParse(
      validEvent({ event_type: "touchdown" }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "event_type",
    );
  });

  it.each([0, 120])("accepts the minute boundary %i", (minute) => {
    expect(
      createMatchEventValidation.safeParse(validEvent({ minute })).success,
    ).toBe(true);
  });

  it("rejects a minute above 120", () => {
    const parsed = createMatchEventValidation.safeParse(
      validEvent({ minute: 121 }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      "minute",
    );
  });

  it("rejects a negative minute", () => {
    expect(
      createMatchEventValidation.safeParse(validEvent({ minute: -1 })).success,
    ).toBe(false);
  });
});
