import { describe, expect, it } from "vitest";
import {
  idParamsValidation,
  managerIdParamsValidation,
  matchIdParamsValidation,
  playerIdParamsValidation,
  refereeIdParamsValidation,
  teamIdParamsValidation,
} from "@shared/utils/params.validation";

const VALID_CUID = "clx1234567890abcdefghij";
const MALFORMED_ID = "not-a-cuid";

const schemas = [
  ["idParamsValidation", idParamsValidation, "id"],
  ["teamIdParamsValidation", teamIdParamsValidation, "teamId"],
  ["playerIdParamsValidation", playerIdParamsValidation, "playerId"],
  ["managerIdParamsValidation", managerIdParamsValidation, "managerId"],
  ["matchIdParamsValidation", matchIdParamsValidation, "matchId"],
  ["refereeIdParamsValidation", refereeIdParamsValidation, "refereeId"],
] as const;

describe("params validation", () => {
  it.each(schemas)("%s accepts a valid cuid", (_name, schema, key) => {
    expect(schema.safeParse({ [key]: VALID_CUID }).success).toBe(true);
  });

  it.each(schemas)("%s rejects a malformed id", (_name, schema, key) => {
    const parsed = schema.safeParse({ [key]: MALFORMED_ID });

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a rejected payload");

    expect(parsed.error.issues.map((issue) => issue.path.join("."))).toContain(
      key,
    );
  });
});
