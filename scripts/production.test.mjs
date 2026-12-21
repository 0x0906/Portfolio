import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import test from "node:test";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");

test("production page, icons, headers and stats request validation", { timeout: 30000 }, async t => {
  const server = spawn(process.execPath, [next, "start", "-H", "127.0.0.1", "-p", "0"], {
    env: { ...process.env, DATABASE_URL: "", NEXT_TELEMETRY_DISABLED: "1", NO_COLOR: "1" },
    windowsHide: true,
    stdio: ["ignore", "pipe", "inherit"],
  });
  t.after(() => server.kill());
  let base;
  for await (const line of createInterface({ input: server.stdout })) {
    const address = line.match(/http:\/\/127\.0\.0\.1:\d+/);
    if (address) base = address[0];
    if (line.includes("Ready") && base) break;
  }
  assert.ok(base, "Run npm run build before running this test");

  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.equal(response.headers.has("x-powered-by"), false);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(response.headers.get("permissions-policy"), /camera=\(\)/);
  const csp = response.headers.get("content-security-policy");
  for (const directive of ["frame-ancestors", "base-uri", "object-src", "script-src-attr"]) {
    assert.ok(csp?.includes(directive + " 'none'"), directive);
  }

  const page = await response.text();
  assert.match(page, /class="wordmark"/);
  assert.match(page, /<title>Vignesh [^<]*Backend Developer/);
  assert.equal(page.match(/<h1\b/g)?.length, 1);
  for (const name of ["TrimURL", "Portfolify"]) {
    assert.ok(page.includes(">" + name + "</h3>"));
  }
  const profile = JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.equal(profile["@type"], "ProfilePage");
  assert.equal(profile.mainEntity.name, "Vignesh");
  const robots = await (await fetch(base + "/robots.txt")).text();
  assert.match(robots, /Disallow: \/api\//);
  const sitemap = await (await fetch(base + "/sitemap.xml")).text();
  assert.match(sitemap, /<urlset\b/);
  const href = page.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const canonical = href && new URL(href).href;
  assert.equal(profile.url, canonical);
  if (canonical) {
    assert.ok(robots.includes("Sitemap: " + canonical + "sitemap.xml"));
    assert.ok(sitemap.includes("<loc>" + canonical + "</loc>"));
    for (const tag of ['property="og:image"', 'name="twitter:image"']) {
      assert.ok(page.includes(tag + ' content="' + canonical + 'portfolio-card.png"'));
    }
  }
  const card = await fetch(base + "/portfolio-card.png");
  assert.equal(card.status, 200);
  assert.equal(card.headers.get("content-type"), "image/png");
  assert.match(page, /name="color-scheme" content="only light"/);
  assert.doesNotMatch(page, /postgres(?:ql)?:\/\/|DATABASE_URL/);
  for (const link of page.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) {
    assert.match(link[0], /rel="[^"]*(?:noopener|noreferrer)/);
  }
  for (const file of ["favicon.ico", "icon.svg", "apple-icon.png"]) {
    assert.ok(page.includes('href="/' + file), file);
    const icon = await fetch(base + "/" + file);
    assert.equal(icon.status, 200);
    assert.match(icon.headers.get("content-type"), /^image\//);
    assert.deepEqual(Buffer.from(await icon.arrayBuffer()), await readFile("app/" + file));
  }

  // Exercise rejection paths only. No visitor events are recorded.
  const endpoint = base + "/api/stats";
  assert.equal((await fetch(endpoint)).status, 405);
  for (const [origin, status] of [[base, 400], ["https://example.org", 403]]) {
    const result = await fetch(endpoint, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: "{}",
    });
    assert.equal(result.status, status);
    assert.equal(result.headers.has("set-cookie"), false);
  }
});
