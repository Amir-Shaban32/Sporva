import { describe, expect, it } from "vitest";
import { Transfer_type } from "@generated/prisma";
import { createTransferValidation } from "@domains/transfer/transfer.validation";

const VALID_CUID = "clx1234567890abcdefghij";
const OTHER_CUID = "clx1234567890abcdefghik";

const validTransfer = (overrides: Record<string, unknown> = {}) => ({
  player_id: VALID_CUID,
  from_team_id: VALID_CUID,
  to_team_id: OTHER_CUID,
  transfer_type: Transfer_type.free,
  transfer_fee: 0,
  ...overrides,
});

const pathsFor = (data: Record<string, unknown>) => {
  const parsed = createTransferValidation.safeParse(data);
  return parsed.success
    ? []
    : parsed.error.issues.map((issue) => issue.path.join("."));
};

describe("createTransferValidation", () => {
  it("accepts a free transfer with a fee of 0", () => {
    expect(createTransferValidation.safeParse(validTransfer()).success).toBe(
      true,
    );
  });

  it("rejects a free transfer with a non-zero fee", () => {
    expect(pathsFor(validTransfer({ transfer_fee: 100 }))).toContain(
      "transfer_fee",
    );
  });

  it("accepts a permanent transfer with a positive fee", () => {
    expect(
      createTransferValidation.safeParse(
        validTransfer({
          transfer_type: Transfer_type.permanent,
          transfer_fee: 1500,
        }),
      ).success,
    ).toBe(true);
  });

  it("rejects a permanent transfer with a fee of 0", () => {
    expect(
      createTransferValidation.safeParse(
        validTransfer({
          transfer_type: Transfer_type.permanent,
          transfer_fee: 0,
        }),
      ).success,
    ).toBe(false);
  });

  it("accepts a loan with a fee of 0", () => {
    expect(
      createTransferValidation.safeParse(
        validTransfer({ transfer_type: Transfer_type.loan, transfer_fee: 0 }),
      ).success,
    ).toBe(true);
  });

  it("rejects a loan with a negative fee", () => {
    expect(
      createTransferValidation.safeParse(
        validTransfer({ transfer_type: Transfer_type.loan, transfer_fee: -1 }),
      ).success,
    ).toBe(false);
  });

  it("rejects a free transfer typed as permanent", () => {
    expect(
      pathsFor({
        ...validTransfer(),
        transfer_type: Transfer_type.permanent,
      }),
    ).toContain("transfer_fee");
  });
});
