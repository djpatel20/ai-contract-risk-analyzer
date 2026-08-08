// Applies prisma/sql-manual/vector.sql against the DATABASE_URL in .env.
// Works with any Postgres host (local Docker, Neon, etc.) — no docker dependency.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const prisma = new PrismaClient();

async function main() {
  const sqlPath = fileURLToPath(new URL("../prisma/sql-manual/vector.sql", import.meta.url));
  const rawSql = readFileSync(sqlPath, "utf8");

  const statements = rawSql
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    console.log(`Applying: ${stmt.replace(/\n/g, " ").slice(0, 72)}...`);
    await prisma.$executeRawUnsafe(stmt);
  }

  console.log("Vector DDL applied successfully.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
