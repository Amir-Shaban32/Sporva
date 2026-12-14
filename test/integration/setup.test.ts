import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "../../src/shared/lib/prisma";

describe("Integration test infrastructure", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("should connect to the test database", async () => {
    const result = await prisma.$queryRaw<Array<{ database: string }>>`
      SELECT current_database() AS database
    `;

    expect(result[0]?.database).toBe("sporva_test");
  });
});