import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { recordVisit } from "../../../lib/portfolio-db";
import { readStatsRequest } from "../../../lib/stats-request";

const cookie = "portfolio-visitor";

export async function POST(request: NextRequest) {
  const headers = request.headers;
  const origin = headers.get("origin");
  if (headers.get("sec-fetch-site") === "cross-site" ||
      (origin && (!URL.canParse(origin) || new URL(origin).host !== headers.get("host")))) {
    return new Response(null, { status: 403 });
  }
  const body = await readStatsRequest(request);
  if (!body) return new Response(null, { status: 400 });
  const existing = request.cookies.get(cookie)?.value;
  const returning = existing && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(existing);
  if (!returning && body.action !== "visit") return new Response(null, { status: 409 });
  const visitor = returning ? existing : randomUUID();
  const code = process.env.VERCEL ? headers.get("x-vercel-ip-country") : null;
  const country = code && /^[A-Z]{2}$/.test(code) && !["XX", "ZZ"].includes(code) ? code : null;
  const leaving = body.action === "leave";
  const summary = !leaving && body.summary === true;

  try {
    const stats = await recordVisit({ visitor, tab: body.tab, country, summary, leaving });
    const response = stats ? NextResponse.json(stats) : new NextResponse(null, { status: 204 });
    response.headers.set("Cache-Control", "private, no-store");
    if (!returning) {
      response.cookies.set(cookie, visitor, {
        httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:",
        maxAge: 365 * 86400, path: "/api/stats",
      });
    }
    return response;
  } catch {
    return new Response(null, { status: 503 });
  }
}
