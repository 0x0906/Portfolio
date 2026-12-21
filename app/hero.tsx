"use client";

import { memo, useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { useMotion } from "./motion";
import PalettePicker from "./palette-picker";
import { SiteStats } from "./site-stats";
import Cat, { type Trick } from "./cat";
import Yarn from "./yarn";
import Halloween, { Pumpkin } from "./halloween";
import "./christmas.css";
import "./fireworks.css";

const Christmas = memo(dynamic(() => import("./christmas")));
const Fireworks = dynamic(() => import("./fireworks"));

function useHoliday() {
  const [holiday, setHoliday] = useState<string>();

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setHoliday(root.dataset.holiday);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["data-holiday"] });
    return () => observer.disconnect();
  }, []);

  return holiday;
}

export default function Hero({ showStats }: { showStats: boolean }) {
  const { enabled, toggle } = useMotion();
  const holiday = useHoliday();
  const masthead = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = masthead.current!;
    const observer = new IntersectionObserver(([entry]) => {
      stage.toggleAttribute("data-edges", entry.intersectionRatio < .8);
      stage.toggleAttribute("data-offscreen", !entry.isIntersecting);
    }, { threshold: [0, .8] });
    observer.observe(stage);
    if (!enabled) return () => observer.disconnect();
    const cat = stage.querySelector<HTMLElement>(".cat")!;
    let frame = 0;
    let pointer: PointerEvent;
    let bounds: DOMRect | undefined;
    function invalidate() {
      bounds = undefined;
    }

    function update() {
      frame = 0;
      const box = bounds ??= cat.getBoundingClientRect();
      const x = (pointer.clientX - box.left) / box.width - .5;
      const y = (pointer.clientY - box.top) / box.height - .53;
      const distance = Math.max(.55, Math.hypot(x, y));
      const face = cat.querySelector<SVGGElement>(".face");
      const pupils = cat.querySelector<SVGGElement>(".pupils");
      if (face) face.style.translate = `${(2 * x / distance).toFixed(2)}px ${(y / distance).toFixed(2)}px`;
      if (pupils) pupils.style.translate = `${(4 * x / distance).toFixed(2)}px ${(3 * y / distance).toFixed(2)}px`;
    }

    function follow(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      pointer = event;
      if (!frame) frame = requestAnimationFrame(update);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      invalidate();
      cat.querySelectorAll<SVGGElement>(".face, .pupils").forEach(part => part.style.removeProperty("translate"));
    }
    const size = new ResizeObserver(invalidate);
    size.observe(stage);
    size.observe(cat);
    window.addEventListener("scroll", invalidate, { passive: true });
    stage.addEventListener("pointermove", follow);
    stage.addEventListener("pointerdown", follow);
    stage.addEventListener("pointerleave", reset);
    stage.addEventListener("pointercancel", reset);
    window.addEventListener("blur", reset);
    return () => {
      observer.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", invalidate);
      reset();
      stage.removeEventListener("pointermove", follow);
      stage.removeEventListener("pointerdown", follow);
      stage.removeEventListener("pointerleave", reset);
      stage.removeEventListener("pointercancel", reset);
      window.removeEventListener("blur", reset);
    };
  }, [enabled]);

  const [reaction, setReaction] = useState<{ trick: Trick; id: number } | null>(null);
  const [color, setColor] = useState(0);
  const [celebration, setCelebration] = useState(0);
  const [swarm, setSwarm] = useState(0);
  function replayFireworks() {
    if (enabled && holiday === "new-year") setCelebration(count => count + 1);
  }
  function pet(trick: Trick) {
    setReaction(previous => ({ trick, id: (previous?.id ?? 0) + 1 }));
    if (trick !== "knead") replayFireworks();
  }

  useEffect(() => {
    if (!reaction) return;
    const timer = setTimeout(() => setReaction(null), reaction.trick === "knead" ? 2100 : 1350);
    return () => clearTimeout(timer);
  }, [reaction]);

  return (
    <div className="masthead" id="top" ref={masthead}>
      <div className="hero-pixels" aria-hidden="true">
        <div className="pixel-field" />
      </div>
      {holiday === "new-year" && createPortal(<Fireworks replay={celebration} />, document.body)}
      {holiday === "halloween" && <Halloween swarm={swarm} />}
      <section className="hero wrap" aria-labelledby="name">
        <div className="stage">
          <div className="status">Open to<br />work</div>
          <Cat reaction={reaction} enabled={enabled} onPet={pet} />
          <a href="#contact" className="say-hi">
            <svg className="bubble" viewBox="0 0 180 94" fill="currentColor" aria-hidden="true">
              <path stroke="var(--ink)" strokeWidth="4" d="M14 3H166V9H173V16H178V54H173V61H166V67H54V73H46V79H38V85H30V91H18V83H24V67H14V61H7V54H2V16H7V9H14Z"/>
            </svg>
            <span>Let’s talk</span>
            <svg className="pointer" viewBox="0 0 28 32" aria-hidden="true">
              <path fill="white" stroke="var(--ink)" strokeWidth="2" d="M2 2H5V5H8V8H11V11H14V14H17V17H20V20H14V23H16V26H18V29H12V26H10V23H8V20H6V23H4V25H2Z"/>
              <path stroke="var(--ink)" strokeWidth="2" d="M14 5L18 1M19 10H26M9 1V-4"/>
            </svg>
          </a>
          <Yarn onCatch={() => pet("catch")} />
        </div>
        <h1 id="name">
          <button className="wordmark" data-color={color} data-shining={!!reaction} type="button" aria-label="Vignesh" aria-description="Change the color of my name and pet the cat."
            onClick={() => {
              setColor(current => (current + 1) % 4);
              pet("purr");
            }}>
            <span key={reaction?.id ?? 0} className="name-ink">Vignesh</span>
          </button>
        </h1>
        <div className="intro">
          <p className="role">Backend Developer</p>
          <p>I build APIs with Node.js, TypeScript, and PostgreSQL.</p>
        </div>
        <div className="hero-bottom">
          <div className="hero-tools">
            {holiday === "christmas" && <Christmas />}
            <button type="button" className="holiday-greeting halloween-greeting"
              disabled={!enabled} onClick={() => setSwarm(count => count + 1)} title="Release the bats">
              <Pumpkin /> Happy Halloween!
            </button>
            <p className="holiday-greeting christmas-greeting">
              <svg viewBox="0 0 28 20" shapeRendering="crispEdges" aria-hidden="true">
                <path fill="#116349" d="M0 1h5v2h5v3h3v7H6v-2H3V7H0zM28 1h-5v2h-5v3h-3v7h7v-2h3V7h3z"/>
                <path fill="#38ab6b" d="M3 4h3v2h3v2h2v2H8V8H5V6H3zM25 4h-3v2h-3v2h-2v2h3V8h3V6h2z"/>
                <path fill="#bb2337" d="M8 11h6v6H8zM15 11h6v6h-6zM12 15h5v5h-5z"/>
                <path fill="#ff6254" d="M9 11h3v3H9zM16 11h3v3h-3zM13 16h2v2h-2z"/>
              </svg>
              Merry Christmas!
            </p>
            <button type="button" className="holiday-greeting new-year-greeting"
              disabled={!enabled} onClick={replayFireworks} title="Replay the fireworks">
              Happy New Year!
            </button>
            <PalettePicker onPreview={() => setColor(0)} />
            <button className="motion-toggle" type="button" onClick={toggle}
              aria-label={enabled ? "Pause animations" : "Play animations"}
              title={enabled ? "Pause animations" : "Play animations"}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
                <path d={enabled ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 3v14l12-7z"} />
              </svg>
            </button>
          </div>
          {showStats && <SiteStats />}
        </div>
      </section>
    </div>
  );
}
