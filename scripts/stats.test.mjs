import assert from "node:assert/strict";
import test from "node:test";
import { neonBatch, recordVisit } from "../lib/portfolio-db.ts";
import { readStatsRequest } from "../lib/stats-request.ts";

process.env.NODE_ENV = "test";

test("stats accept only small JSON events, including when no length is supplied", async () => {
  const event = { action: "visit", tab: "a".repeat(24), summary: true };
  const parse = (body, type = "application/json") => readStatsRequest(
    new Request("http://localhost/api/stats", { method: "POST", headers: { "content-type": type }, body })
  );
  const json = JSON.stringify(event);
  assert.deepEqual(await parse(json, "application/json; charset=utf-8"), event);
  assert.equal(await parse(json.padEnd(513)), null);
  assert.equal(await parse(json, "text/plain"), null);
  assert.equal(await parse("{"), null);
  for (const invalid of [{ action: "rate" }, { rating: 5 }, { summary: "true" }, { tab: "short" }]) {
    assert.equal(await parse(JSON.stringify({ ...event, ...invalid })), null);
  }
});

test("visits, visibility and country rankings", async () => {
  function visit(visitor, now, options) {
    return recordVisit({
      visitor, tab: "one", country: null, summary: true, leaving: false,
      ...options,
    }, now);
  }
  const first = await visit("a", 100, { country: "IN" });
  assert.equal(first.visits, 1);
  assert.deepEqual(Object.keys(first).sort(), ["averageSeconds", "countries", "online", "visits"]);
  assert.equal(first.online, 1);
  assert.equal(await visit("a", 130, { summary: false }), null);
  await visit("a", 135, { tab: "two" });
  const updated = await visit("a", 140, { tab: "two" });
  assert.equal(updated.visits, 1);
  assert.equal(updated.averageSeconds, 40);
  assert.equal((await visit("a", 143, { leaving: true })).online, 1);
  const hidden = await visit("a", 145, { tab: "two", leaving: true });
  assert.equal(hidden.online, 0);
  assert.equal((await visit("a", 165)).averageSeconds, 45);
  const second = await visit("b", 171, { country: "US" });
  assert.equal(second.online, 2);
  assert.equal((await visit("b", 232)).online, 1);
  await visit("c", 245, { country: "IN" });
  await visit("d", 250, { country: "AU" });
  await visit("e", 255, { country: "CA" });
  const unknown = await visit("f", 260);
  assert.deepEqual(unknown.countries, [
    { code: "IN", visitors: 2 }, { code: "AU", visitors: 1 }, { code: "CA", visitors: 1 },
  ]);
  const returning = await visit("a", 1965);
  assert.equal(returning.visits, 7);
  assert.equal(returning.online, 1);
  assert.equal(returning.averageSeconds, Math.round((45 + 61) / 7));
});

test("the Neon transport targets only the matching regional SQL endpoint", async t => {
  const connection = "postgresql://ep-test-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb";
  const queries = [{ query: "SELECT $1", params: ["IN"] }];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.c-5.ap-southeast-1.aws.neon.tech/sql");
    assert.equal(init.headers["Neon-Connection-String"], connection);
    assert.equal(init.redirect, "error");
    assert.deepEqual(JSON.parse(init.body), { queries });
    return Response.json({ results: [{ rows: [] }] });
  });
  await neonBatch(connection, queries);
  await assert.rejects(neonBatch("postgresql://example.com/db", queries), /Neon Postgres/);
});
