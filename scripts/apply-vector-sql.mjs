// Applies prisma/sql-manual/vector.sql to the local pgvector container.
// Cross-platform (avoids shell-specific stdin redirection): Node pipes the
// file contents into `docker compose exec -T db psql` directly.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const sqlPath = fileURLToPath(new URL("../prisma/sql-manual/vector.sql", import.meta.url));
const sql = readFileSync(sqlPath, "utf8");

const result = spawnSync(
  "docker",
  ["compose", "exec", "-T", "db", "psql", "-U", "contracts", "-d", "contracts"],
  { input: sql, stdio: ["pipe", "inherit", "inherit"] },
);

if (result.status !== 0) {
  console.error(`apply-vector-sql failed with exit code ${result.status}`);
  process.exit(result.status ?? 1);
}
