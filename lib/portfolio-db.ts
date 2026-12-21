import { mkdirSync, readFileSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";

type Query = { query: string; params: (string | number | null)[] };
type Result = { rows: Record<string, string | number | null>[] };

export function schema() {
  return readFileSync("db/portfolio.sql", "utf8");
}

// Send the write and its optional summary as one parameterized Neon transaction.
export async function neonBatch(connection: string, queries: Query[]): Promise<Result[]> {
  const url = new URL(connection);
  if (!["postgres:", "postgresql:"].includes(url.protocol) ||
      !/^ep-[a-z0-9-]+\.[a-z0-9.-]+\.neon\.tech$/.test(url.hostname)) {
    throw new Error("Expected a Neon Postgres endpoint");
  }
  const host = url.hostname.replace(/^[^.]+\./, "api.");
  const response = await fetch(`https://${host}/sql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": connection,
      "Neon-Raw-Text-Output": "true",
    },
    body: JSON.stringify({ queries }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Neon query failed (${response.status})`);
  const { results } = await response.json();
  if (!Array.isArray(results) || results.length !== queries.length) throw new Error("Invalid Neon response");
  return results;
}

// Exercise the same SQL locally without sending development visits to production.
let local: DatabaseSync | undefined;
function localBatch(queries: Query[]): Result[] {
  if (!local) {
    const sqlite = process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");
    const testing = process.env.NODE_ENV === "test";
    if (!testing) mkdirSync(".local", { recursive: true });
    local = new sqlite.DatabaseSync(testing ? ":memory:" : ".local/portfolio.sqlite");
    local.exec(schema());
  }
  const db = local;
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = queries.map(({ query, params }) => {
      const args = Object.fromEntries(params.map((value, i) => [String(i + 1), value]));
      const rows = db.prepare(query).all(args) as Result["rows"];
      return { rows };
    });
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

type Visit = {
  visitor: string;
  tab: string;
  country: string | null;
  summary: boolean;
  leaving: boolean;
};

export async function recordVisit(
  { visitor, tab, country, summary, leaving }: Visit,
  now = Math.floor(Date.now() / 1000),
) {
  // One row per browser. Ignore long gaps and end only the active tab's timer.
  const queries: Query[] = [{
    query: `INSERT INTO portfolio_visitors AS v
      (visitor_id, last_seen, active_tab, country)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (visitor_id) DO UPDATE SET
        visits = v.visits + CASE WHEN excluded.last_seen - v.last_seen >= 1800 THEN 1 ELSE 0 END,
        seconds_viewed = v.seconds_viewed + CASE
          WHEN v.active_tab IS NOT NULL AND excluded.last_seen - v.last_seen BETWEEN 0 AND 65
          THEN excluded.last_seen - v.last_seen ELSE 0 END,
        last_seen = excluded.last_seen,
        active_tab = CASE WHEN $5 = 1 THEN NULL ELSE excluded.active_tab END,
        country = COALESCE(v.country, excluded.country)
      WHERE excluded.last_seen >= v.last_seen AND ($5 = 0 OR v.active_tab = excluded.active_tab)`,
    params: [visitor, now, tab, country, leaving ? 1 : 0],
  }];
  if (summary) {
    queries.push({
      query: `SELECT SUM(visits) AS visits, SUM(seconds_viewed) AS seconds,
        COUNT(CASE WHEN active_tab IS NOT NULL AND last_seen >= $1 THEN 1 END) AS online
        FROM portfolio_visitors`,
      params: [now - 65],
    }, {
      query: `SELECT country, COUNT(*) AS visitors FROM portfolio_visitors
        WHERE country IS NOT NULL GROUP BY country ORDER BY visitors DESC, country LIMIT 3`,
      params: [],
    });
  }
  const connection = process.env.NODE_ENV === "test" ? undefined : process.env.DATABASE_URL;
  if (!connection && process.env.NODE_ENV === "production") throw new Error("Missing DATABASE_URL");
  const results = connection ? await neonBatch(connection, queries) : localBatch(queries);
  if (!summary) return null;
  const row = results[1].rows[0];
  return {
    visits: Number(row.visits),
    online: Number(row.online),
    averageSeconds: Math.round(Number(row.seconds) / Number(row.visits)),
    countries: results[2].rows.map(r => ({ code: String(r.country), visitors: Number(r.visitors) })),
  };
}
