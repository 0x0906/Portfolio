"use client";

import { useEffect, useRef, useState } from "react";
import HolidayHat from "./holiday-hat";

const tricks = ["purr", "wave", "jump", "knead"] as const;
export type Trick = typeof tricks[number] | "catch";
type Mood = Trick | "idle" | "sleep";
const captions: Record<Mood, string> = {
  idle: "Pet me", purr: "Purrr!", wave: "Hi!", jump: "Boing!", knead: "Biscuits!", catch: "Got it!", sleep: "Zzz…",
};

export function CatArt({ mood = "idle", repeat = 0 }: { mood?: Mood; repeat?: number }) {
  const happy = mood === "purr" || mood === "knead";
  return (
    <svg viewBox="0 0 80 56" fill="var(--cat-fur)" shapeRendering="crispEdges" aria-hidden="true">
      {happy && (
        <g key={"burst" + repeat} className="burst" fill="#ff4431">
          <path d="M0 7h3v2h2V7h3v5H6v2H4v1H3v-2H1v-2H0z"/>
          <path d="M70 12h3v2h2v-2h3v5h-2v2h-2v1h-1v-2h-2v-2h-1z"/>
        </g>
      )}
      <g className="face" key={repeat}>
        <path d="M14 39V23h2V12h16v-1h16v1h16v11h2v16h-2v4h-4v3H20v-3h-4v-4z"/>
        <g className="cat-ear">
          <path d="M16 20V4h4v2h3v2h3v2h3v2h3v8z"/>
          <path fill="#f89889" d="M19 10h2v2h3v2h3v1h-4v2h-4z"/>
        </g>
        <path d="M64 20V4h-4v2h-3v2h-3v2h-3v2h-3v8z"/>
        <path fill="#f89889" d="M61 10h-2v2h-3v2h-3v1h4v2h4z"/>
        <path d="M5 28h6v1h9v2h-9v-1H5zM3 36h7v-1h8v2h-8v1H3zM75 28h-6v1h-9v2h9v-1h6zM77 36h-7v-1h-8v2h8v1h7z"/>
        {mood === "sleep" ? (
          <path fill="var(--cat-eyes)" d="M21 27h3v2h8v-2h3v3h-2v2H23v-2h-2zM45 27h3v2h8v-2h3v3h-2v2H47v-2h-2z"/>
        ) : mood === "wave" ? (
          <g fill="var(--cat-eyes)">
            <path d="M20 23h2v-3h3v-1h6v1h3v3h2v8h-2v2h-3v2h-6v-2h-3v-2h-2zM46 26h3v-2h5v-2h4v3h-4v2h-2v1h4v2h2v2h-5v-2h-4v-1h-3z"/>
            <path fill="var(--cat-fur)" d="M25 23h6v8h-6z"/>
            <path d="M26 24h2v2h-2z"/>
          </g>
        ) : happy ? (
          <path fill="var(--cat-eyes)" d="M21 30v-5h2v-2h2v-2h6v2h2v2h2v5h-3v-4h-2v-2h-4v2h-2v4zM45 30v-5h2v-2h2v-2h6v2h2v2h2v5h-3v-4h-2v-2h-4v2h-2v4z"/>
        ) : (
          <g className="eyes">
            <path fill="var(--cat-eyes)" d="M20 23h2v-3h3v-1h6v1h3v3h2v8h-2v2h-3v2h-6v-2h-3v-2h-2zM44 23h2v-3h3v-1h6v1h3v3h2v8h-2v2h-3v2h-6v-2h-3v-2h-2z"/>
            <g className="pupils">
              <path d="M25 23h6v8h-6zM49 23h6v8h-6z"/>
              <path fill="var(--cat-eyes)" d="M26 24h2v2h-2zM50 24h2v2h-2z"/>
            </g>
          </g>
        )}
        <path fill="#ff9d91" d="M38 32h4v2h-1v1h-2v-1h-1zM19 35h5v2h-5zM56 35h5v2h-5z"/>
        <path fill="var(--cat-eyes)" d="M34 36h2v2h3v-2h2v2h3v-2h2v3h-2v1h-3v-1h-2v1h-3v-1h-2z"/>
        <HolidayHat transform="rotate(-6 40 11)" />
        {happy && <path className="heart" fill="#ff4431" d="M34 0h4v2h4V0h4v2h2v5h-2v2h-2v2h-2v2h-4v-2h-2V9h-2V7h-2V2h2z"/>}
      </g>
      <g className="paw">
        <path d="M17 46h3v-3h13v3h2v6h-2v2H19v-2h-2z"/>
        <path fill="#63625e" d="M22 49h1v5h-1zM28 49h1v5h-1z"/>
      </g>
      {mood === "wave" ? (
        <g className="wave-paw">
          <path d="M51 49v-8h5v-6h3v-3h3v-2h8v2h3v3h2v9h-3v3h-6v3h-7v2h-8z"/>
          <path fill="#ff9d91" d="M60 35h3v3h-3zM65 33h3v3h-3zM70 35h3v3h-3zM63 39h6v2h1v3h-8v-3h1z"/>
        </g>
      ) : (
        <g className="other-paw">
          <path d="M45 46h2v-3h13v3h3v6h-2v2H47v-2h-2z"/>
          <path fill="#63625e" d="M51 49h1v5h-1zM57 49h1v5h-1z"/>
        </g>
      )}
    </svg>
  );
}

type CatProps = {
  enabled: boolean;
  reaction: { trick: Trick; id: number } | null;
  onPet: (trick: Trick) => void;
};

export default function Cat({ reaction, enabled, onPet }: CatProps) {
  const button = useRef<HTMLButtonElement>(null);
  const next = useRef(0);
  const stroke = useRef<{ id: number; start: number; rubbed: boolean } | null>(null);
  const [sleeping, setSleeping] = useState(false);
  const mood = reaction?.trick ?? (enabled && sleeping ? "sleep" : "idle");

  useEffect(() => {
    if (!enabled || reaction) return;
    const cat = button.current!;
    const hero = cat.closest<HTMLElement>(".masthead")!;
    let visible = false;
    let timer: number;
    let lastActivity = 0;
    let napping = false;
    function checkIdle() {
      const remaining = lastActivity + 16000 - performance.now();
      if (remaining > 0) {
        timer = window.setTimeout(checkIdle, remaining);
        return;
      }
      napping = true;
      setSleeping(true);
      timer = window.setTimeout(wake, 6000);
    }
    function wake() {
      clearTimeout(timer);
      lastActivity = performance.now();
      napping = false;
      setSleeping(false);
      if (visible && !document.hidden && !document.querySelector("dialog[open]")) {
        timer = window.setTimeout(checkIdle, 16000);
      }
    }
    function activity() {
      lastActivity = performance.now();
      if (napping) wake();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(cat);
    hero.addEventListener("pointermove", activity);
    hero.addEventListener("pointerdown", activity);
    hero.addEventListener("keydown", activity);
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("toggle", wake, true);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      hero.removeEventListener("pointermove", activity);
      hero.removeEventListener("pointerdown", activity);
      hero.removeEventListener("keydown", activity);
      document.removeEventListener("visibilitychange", wake);
      document.removeEventListener("toggle", wake, true);
    };
  }, [enabled, reaction]);

  return (
    <button ref={button} type="button" className="cat" aria-label="Pet the cat"
      aria-description="Tap for a new trick or rub sideways to make the cat knead."
      data-mood={mood}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        stroke.current = { id: event.pointerId, start: event.clientX, rubbed: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const drag = stroke.current;
        if (!(event.buttons & 1) || drag?.id !== event.pointerId || drag.rubbed) return;
        if (Math.abs(event.clientX - drag.start) >= Math.max(14, event.currentTarget.clientWidth * .12)) {
          drag.rubbed = true;
          onPet("knead");
        }
      }}
      onPointerCancel={() => { stroke.current = null; }}
      onClick={event => {
        if (event.detail > 0 && stroke.current?.rubbed) return;
        onPet(tricks[next.current]);
        next.current = (next.current + 1) % tricks.length;
      }}>
      <CatArt mood={mood} repeat={reaction?.id} />
      <span aria-hidden="true">{captions[mood]}
        <svg className="pet-arrow" viewBox="0 0 64 36" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 3C60 26 33 32 5 24M14 15 4 24 13 34"/>
        </svg>
      </span>
    </button>
  );
}
