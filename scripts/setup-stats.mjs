import { existsSync } from "node:fs";
import { neonBatch, schema } from "../lib/portfolio-db.ts";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}
if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL in .env.local or the server environment first.");
  process.exitCode = 1;
} else {
  try {
    await neonBatch(process.env.DATABASE_URL, [{ query: schema(), params: [] }]);
    console.log("Portfolio stats table ready.");
  } catch {
    console.error("Could not set up the stats table. Check Neon access, DATABASE_URL and CREATE permissions.");
    process.exitCode = 1;
  }
}
