import { describe, expect, it } from "vitest";
import {
  Event_types,
  Foot_preference,
  Match_status,
  Positions,
} from "@generated/prisma";
import { checkValidCreateMatchEvent } from "@domains/match-event/rules/check-create-event";
import type { ICreateMatchEvent } from "@domains/match-event/match-event.types";
import type { IPlayer } from "@domains/player/player.types";
import { UnprocessableEntityError } from "@shared/errors/app-error";
import { makeMatch } from "../../../helpers/match-fixture";

const captureError = (fn: () => void): unknown => {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
};

const makePlayer = (overrides: Partial<IPlayer> = {}): IPlayer => ({
  id: "player-1",
  first_name: "Test",
  last_name: "Player",
  birth_date: new Date("2000-01-01T00:00:00.000Z"),
  nationality: "Testland",
  jersey_number: 10,
  position: Positions.ST,
  preferred_foot: Foot_preference.RIGHT,
  joined_date: new Date("2025-01-01T00:00:00.000Z"),
  team_id: "team-home",
  is_retired: false,
  retired_date: null,
  created_at: new Date("2025-01-01T00:00:00.000Z"),
  updated_at: new Date("2025-01-01T00:00:00.000Z"),
  ...overrides,
});

const makeEvent = (
  overrides: Partial<ICreateMatchEvent> = {},
): ICreateMatchEvent => ({
  match_id: "match-1",
  player_id: "player-1",
  team_id: "team-home",
  event_type: Event_types.GOAL,
  minute: 10,
  ...overrides,
});

describe("checkValidCreateMatchEvent", () => {
  const liveMatch = makeMatch({
    status: Match_status.LIVE,
    host_team_id: "team-home",
    guest_team_id: "team-away",
  });

  it("rejects a player that does not belong to the given team", () => {
    const player = makePlayer({ team_id: "team-home" });
    const event = makeEvent({ team_id: "team-away" });

    const error = captureError(() =>
      checkValidCreateMatchEvent(event, player, liveMatch),
    );

    expect(error).toBeInstanceOf(UnprocessableEntityError);
    expect(error).toHaveProperty(
      "message",
      "Player does not belong to the specified team",
    );
  });

  it("rejects a team that does not belong to the match", () => {
    const player = makePlayer({ team_id: "team-outsider" });
    const event = makeEvent({ team_id: "team-outsider" });

    const error = captureError(() =>
      checkValidCreateMatchEvent(event, player, liveMatch),
    );

    expect(error).toBeInstanceOf(UnprocessableEntityError);
    expect(error).toHaveProperty(
      "message",
      "Team does not belong to this match",
    );
  });

  it("rejects an event when the match is not LIVE", () => {
    const player = makePlayer({ team_id: "team-home" });
    const event = makeEvent({ team_id: "team-home" });
    const match = makeMatch({
      status: Match_status.SCHEDULED,
      host_team_id: "team-home",
      guest_team_id: "team-away",
    });

    const error = captureError(() =>
      checkValidCreateMatchEvent(event, player, match),
    );

    expect(error).toBeInstanceOf(UnprocessableEntityError);
    expect(error).toHaveProperty(
      "message",
      "Match must be live to add events",
    );
  });

  it("accepts a valid event for a live match", () => {
    const player = makePlayer({ team_id: "team-away" });
    const event = makeEvent({ team_id: "team-away" });

    expect(
      captureError(() =>
        checkValidCreateMatchEvent(event, player, liveMatch),
      ),
    ).toBeUndefined();
  });
});
