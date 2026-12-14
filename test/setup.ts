
const databaseUrl = process.env.DATABASE_URL;

if (process.env.NODE_ENV !== "test") {
  throw new Error("Tests must run with NODE_ENV=test");
}

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required for tests");
}

const databaseName = new URL(databaseUrl).pathname.slice(1);

if (databaseName !== "sporva_test") {
  throw new Error(
    `Tests must use sporva_test database, received: ${databaseName}`,
  );
}
