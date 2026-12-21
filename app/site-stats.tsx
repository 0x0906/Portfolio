"use client";

import { useEffect, useRef, useState } from "react";
import type { recordVisit } from "../lib/portfolio-db";
import { useMotion } from "./motion";
import "./site-stats.css";

type Stats = NonNullable<Awaited<ReturnType<typeof recordVisit>>>;
type Action = "visit" | "pulse" | "leave";

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes}m ${String(seconds % 60).padStart(2, "0")}s` : `${seconds}s`;
}

function useVisitorStats() {
  const { ready } = useMotion();
  const panel = useRef<HTMLElement>(null);
  const [stats, setStats] = useState<Stats>();
  const [offline, setOffline] = useState(false);
  const [nearby, setNearby] = useState(false);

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
            // The counter returned to view during a heartbeat.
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
      setNearby(near);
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

  return { stats, offline, panel, nearby };
}

function useStatIndex(rotating: boolean, count: number) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!rotating) return;
    let timer: number;
    function schedule() {
      clearTimeout(timer);
      if (document.hidden || document.querySelector("dialog[open]")) return;
      timer = window.setTimeout(() => setIndex((index + 1) % count), 7000);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    document.addEventListener("toggle", schedule, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      document.removeEventListener("toggle", schedule, true);
    };
  }, [rotating, count, index]);

  return [index, setIndex] as const;
}

export function SiteStats() {
  const { stats, offline, panel, nearby } = useVisitorStats();
  const { enabled } = useMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const available = !!stats && !offline;
  const rotating = available && enabled && nearby && !hovered && !focused;
  const items = [
    { value: stats?.online.toLocaleString("en"), label: "online now" },
    { value: stats?.visits.toLocaleString("en"), label: stats?.visits === 1 ? "visit" : "visits" },
    { value: stats && duration(stats.averageSeconds), label: "avg. visit" },
  ];
  const count = items.length;
  const [index, setIndex] = useStatIndex(rotating, count);
  const current = items[index];

  return (
    <section ref={panel} className="site-stats" aria-label="Visitor stats">
      <button type="button" disabled={!available} title={available ? "Show next stat" : undefined}
        onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onClick={() => setIndex(i => (i + 1) % count)}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          setIndex(i => (i + (event.key === "ArrowLeft" ? -1 : 1) + count) % count);
        }}>
        {available ? (
          <>
            <span className="stat-reading" key={index}>
              <svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                {index === 0 && <>
                  <path fillRule="evenodd" d="M6 4h8v2h3v2h2v4h-2v2h-3v2H6v-2H3v-2H1V8h2V6h3zM6 6v2H4v4h2v2h8v-2h2V8h-2V6z" />
                  <path fill="#078457" d="M7 7h6v6H7z" />
                  <path fill="white" d="M7 7h2v2H7z" />
                </>}
                {index === 1 && <path d="M5 2h4v8H3V4h2zM4 12h5v3H4zM11 6h4v2h2v6h-6zM11 16h5v3h-5z" />}
                {index === 2 && <path fillRule="evenodd" d="M5 1h10v2h2v2h2v10h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2zM5 3v2H3v10h2v2h10v-2h2V5h-2V3zM9 5h2v5h3v2H9z" />}
              </svg>
              <b>{current.value}</b> {current.label}
            </span>
            <span className="stat-pages" aria-hidden="true">
              {items.map((item, i) => <i key={item.label} data-active={i === index} />)}
            </span>
            <span className="sr-only">Show next stat</span>
          </>
        ) : (offline ? "Stats unavailable" : "Loading stats…")}
      </button>
    </section>
  );
}
