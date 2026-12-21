"use client";

import { useEffect, useRef, useState } from "react";
import type { recordVisit } from "../lib/portfolio-db";
import { useMotion } from "./motion";
import "./site-stats.css";

type Stats = NonNullable<Awaited<ReturnType<typeof recordVisit>>>;
type Action = "visit" | "pulse" | "leave";
const regions = new Intl.DisplayNames(["en"], { type: "region" });

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes}m ${String(seconds % 60).padStart(2, "0")}s` : `${seconds}s`;
}

function useVisitorStats() {
  const { ready } = useMotion();
  const panel = useRef<HTMLElement>(null);
  const [stats, setStats] = useState<Stats>();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const tab = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("");
    let active = false;
    let disposed = false;
    // Include the hero totals in the initial visit, before the first observer callback.
    let near = true;
    let pending = false;
    let started = false;
    let timer: ReturnType<typeof setInterval>;

    async function send(action: Action) {
      const leaving = action === "leave";
      if (!leaving && (pending || !active)) return;
      if (!leaving) pending = true;
      const summary = !leaving && near;
      try {
        const result = await fetch("/api/stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, tab, summary }),
          keepalive: leaving,
        });
        if (disposed || leaving) return;
        if (result.status === 409) started = false;
        if (!result.ok) throw new Error();
        started = true;
        if (summary) setStats(await result.json());
        setOffline(false);
      } catch {
        if (!disposed && !leaving) setOffline(true);
      } finally {
        if (!leaving && !disposed) {
          pending = false;
          if (started && !summary && near && active) {
            // The strip returned to view during a heartbeat.
            void send("pulse");
          }
        }
      }
    }

    function show() {
      if (active || document.hidden) return;
      active = true;
      void send("visit");
      timer = setInterval(() => void send(started ? "pulse" : "visit"), 30000);
    }
    function hide() {
      if (!active) return;
      active = false;
      clearInterval(timer);
      void send("leave");
    }
    function visibility() {
      if (document.hidden) hide();
      else show();
    }
    const observer = new IntersectionObserver(([entry]) => {
      const wasNear = near;
      near = entry.isIntersecting;
      if (!wasNear && near && active) void send(started ? "pulse" : "visit");
    }, { rootMargin: "250px" });
    observer.observe(panel.current!);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", show);
    show();
    return () => {
      disposed = true;
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", show);
    };
  }, [ready]);

  return { stats, offline, panel };
}

function CountryFlag({ code }: { code: string }) {
  // Some system emoji fonts render the regional indicators as two letters.
  const symbol = String.fromCodePoint(...Array.from(code, char => 0x1f1e6 + char.charCodeAt(0) - 65));
  return <span className="country-flag" aria-hidden="true">{symbol}</span>;
}

function StatValue({ value }: { value?: string }) {
  return <b key={value}>{value ?? "—"}</b>;
}

export function SiteStats() {
  const { stats, offline, panel } = useVisitorStats();
  const countries = stats?.countries ?? [];
  const online = !offline ? stats?.online : undefined;
  const items = (
    <>
      <li>
        <span className="online-dot" data-live={!!online} aria-hidden="true" />
        <StatValue value={online?.toLocaleString("en")} /> online now
      </li>
      <li><StatValue value={stats?.visits.toLocaleString("en")} /> {stats?.visits === 1 ? "visit" : "visits"}</li>
      <li><StatValue value={stats && duration(stats.averageSeconds)} /> avg. visit</li>
      {countries.length > 0 && (
        <li className="visitor-countries">
          Top countries
          {countries.map(({ code, visitors }) => (
            <span key={code}>
              <CountryFlag code={code} /> <span className="country-name">{regions.of(code)}</span>
              <StatValue value={visitors.toLocaleString("en")} />
            </span>
          ))}
        </li>
      )}
    </>
  );

  return (
    <section ref={panel} className="site-stats" aria-label="Visitor stats"
      onPointerEnter={event => event.currentTarget.setAttribute("data-paused", "")}
      onPointerLeave={event => event.currentTarget.removeAttribute("data-paused")}
      onPointerCancel={event => event.currentTarget.removeAttribute("data-paused")}>
      <div className="stats-track" data-countries={countries.length}>
        {/* Each pair fills at least one viewport. Only the first list is read aloud. */}
        {[0, 1, 2, 3].map(copy => (
          <ul key={copy} aria-hidden={copy !== 0}>
            {items}
          </ul>
        ))}
      </div>
    </section>
  );
}
