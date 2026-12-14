
import { describe, expect, it } from "vitest";
import { prisma } from "../../src/shared/lib/prisma";

describe("Integration test infrastructure", () => {
  it("should create test data", async () => {
    const manager = await prisma.managers.create({
      data: {
        last_name: "Test Manager",
        birth_date: new Date("1980-01-01"),
        nationality: "Egyptian",
      },
    });

    const team = await prisma.teams.create({
      data: {
        name: "Test Team",
        founded_year: 2020,
        city: "Mansoura",
        stadium: "Test Stadium",
        current_manager_id: manager.id,
      },
    });

    expect(team.current_manager_id).toBe(manager.id);

    const savedTeam = await prisma.teams.findUnique({
      where: { id: team.id },
    });

    expect(savedTeam).not.toBeNull();
  });

  it("should start with an empty database", async () => {
    const [managers, teams] = await Promise.all([
      prisma.managers.count(),
      prisma.teams.count(),
    ]);

    expect(managers).toBe(0);
    expect(teams).toBe(0);
  });
});
