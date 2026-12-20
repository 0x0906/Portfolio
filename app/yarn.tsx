"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { useMotion } from "./motion";

type Drag = { id: number; x: number; y: number };

export default function Yarn({ onCatch }: { onCatch: () => void }) {
  const { enabled } = useMotion();
  const button = useRef<HTMLButtonElement>(null);
  const drag = useRef<Drag | null>(null);
  const flight = useRef<Animation | null>(null);
  const contact = useRef<ReturnType<typeof setTimeout> | null>(null);

  function stop() {
    if (contact.current !== null) clearTimeout(contact.current);
    flight.current?.cancel();
    flight.current = null;
    drag.current = null;
    const toy = button.current;
    toy?.style.removeProperty("transform");
    toy?.closest(".stage")?.removeAttribute("data-chasing");
  }

  useEffect(() => {
    window.addEventListener("resize", stop);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("resize", stop);
      window.removeEventListener("blur", stop);
      stop();
    };
  }, [enabled]);

  function toss() {
    const toy = button.current;
    const stage = toy?.closest(".stage");
    const paw = stage?.querySelector(".paw");
    if (!toy || !stage || !paw || flight.current) return;
    if (!enabled || !toy.animate) {
      stop();
      onCatch();
      return;
    }

    const from = toy.getBoundingClientRect();
    toy.style.removeProperty("transform");
    const home = toy.getBoundingClientRect();
    const target = paw.getBoundingClientRect();
    const x = from.left - home.left;
    const y = from.top - home.top;
    const dx = target.left - home.left - home.width * .83;
    const dy = target.top - home.top - home.height * .6;
    const lift = Math.min(home.width * 1.4, stage.clientHeight * .48);
    const clearance = Math.max(0, Math.min(from.top, target.top - home.height * .6) - 4);
    // Each leg follows a parabola. The paw sends the ball back with a smaller bounce.
    const points = [[0,x,y,0], [.4,dx,dy,Math.min(lift, clearance)], [.82,dx*.16,0,lift*.85], [1,0,0,lift*.17]];
    const frames: Keyframe[] = [];
    for (let i = 1; i < points.length; i++) {
      const [time, left, top] = points[i - 1];
      const [end, right, bottom, height] = points[i];
      for (let step = 0; step <= 16; step++) {
        const t = step / 16;
        const px = left + (right - left) * t;
        const py = top + (bottom - top) * t - 4 * height * t * (1 - t);
        frames.push({ offset: time + (end - time) * t,
          transform: `translate(${px}px,${py}px) rotate(${px * 75 / home.width}deg)` });
      }
    }
    stage.setAttribute("data-chasing", "");
    const duration = 1100;
    flight.current = toy.animate(frames, duration);
    contact.current = setTimeout(onCatch, duration * .4);
    flight.current.onfinish = stop;
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const origin = drag.current;
    if (origin?.id !== event.pointerId || !enabled) return;
    const margin = event.currentTarget.offsetWidth;
    const x = Math.max(margin - origin.x, Math.min(innerWidth - origin.x - margin, event.clientX - origin.x));
    const y = Math.max(margin - origin.y, Math.min(innerHeight - origin.y - margin, event.clientY - origin.y));
    event.currentTarget.style.transform = `translate(${x}px,${y}px)`;
  }

  return (
    <button ref={button} type="button" className="yarn" aria-label="Toss the yarn to the cat"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || flight.current) return;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={move}
      onPointerCancel={stop}
      onPointerUp={event => {
        if (drag.current?.id !== event.pointerId) return;
        drag.current = null;
        if (enabled) toss();
      }}
      onClick={event => { if (!enabled || event.detail === 0) toss(); }}>
      <span aria-hidden="true">Toss me</span>
      <svg viewBox="0 0 48 48" aria-hidden="true" shapeRendering="crispEdges">
        <path fill="var(--ink)" d="M15 3h18v3h6v5h4v6h3v15h-3v5h-4v5h-7v3H16v-3H9v-4H5v-7H2V17h3v-6h4V7h6z"/>
        <path fill="#fa6247" d="M17 6h14v3h6v4h3v6h3v11h-3v5h-4v4h-6v3H18v-3h-6v-4H8v-6H5v-9h3v-7h4v-3h5z"/>
        <path fill="none" stroke="#a72836" strokeWidth="2.6" d="M8 30Q14 15 30 7M12 36Q18 18 37 12M18 40Q22 23 40 18M23 28Q32 29 36 39M28 23Q35 24 41 33M11 11l5 6M6 17l5 5"/>
        <path fill="none" stroke="#ffbf88" strokeWidth="3" d="M10 25l4-6m3-3 7-6m-6 18 6-7"/>
      </svg>
    </button>
  );
}
