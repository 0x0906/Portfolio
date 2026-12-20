"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "./motion";
import { Arrow } from "./art";
import { quotes } from "./portfolio";

export default function Quotes() {
  const [index, setIndex] = useState(0);

  const { enabled } = useMotion();
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const slides = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const rotating = playing && visible && !hovered;

  useEffect(() => {
    setPlaying(enabled);
  }, [enabled]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    observer.observe(slides.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rotating) return;
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden || document.querySelector("dialog[open]")) return;
      timer = window.setTimeout(() => {
        setIndex(current => (current + 1) % quotes.length);
      }, 7000);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    document.addEventListener("toggle", schedule, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      document.removeEventListener("toggle", schedule, true);
    };
  }, [index, rotating]);

  function changeQuote(step: number) {
    setPlaying(false);
    setIndex(current => (current + step + quotes.length) % quotes.length);
  }

  return (
    <section className="quotes" id="quotes" aria-labelledby="quotes-title" aria-roledescription="carousel">
      <div className="quote-inner wrap">
        <h2 id="quotes-title">Anime quotes</h2>
        <div
          ref={slides}
          aria-live={rotating ? "off" : "polite"}
          aria-atomic="true"
          onPointerEnter={event => setHovered(event.pointerType === "mouse")}
          onPointerLeave={() => setHovered(false)}
          onPointerDown={event => {
            if (event.pointerType !== "touch" || !event.isPrimary) return;
            start.current = event.clientX;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => { start.current = null; }}
          onPointerUp={event => {
            if (start.current === null || !event.isPrimary) return;
            const distance = event.clientX - start.current;
            start.current = null;
            if (Math.abs(distance) > 40) changeQuote(distance < 0 ? 1 : -1);
          }}
        >
          {quotes.map((quote, i) => (
            <figure key={quote.text} aria-hidden={i !== index}>
              <blockquote>“{quote.text}”</blockquote>
              <figcaption>{quote.author} <cite>{quote.source}</cite></figcaption>
            </figure>
          ))}
        </div>
        <div className="quote-controls" onFocus={event => {
          if (event.target.matches(":focus-visible")) setPlaying(false);
        }} onKeyDown={event => {
          if (event.key === "ArrowLeft") changeQuote(-1);
          if (event.key === "ArrowRight") changeQuote(1);
        }}>
          <button type="button" aria-label={playing ? "Pause quotes" : "Play quotes"}
            onClick={() => setPlaying(current => !current)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d={playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 3v14l12-7z"} />
            </svg>
          </button>
          <button type="button" aria-label="Previous quote" onClick={() => changeQuote(-1)}>
            <Arrow className="previous" />
          </button>
          <span>{index + 1} of {quotes.length}</span>
          <button type="button" aria-label="Next quote" onClick={() => changeQuote(1)}>
            <Arrow className="next" />
          </button>
        </div>
      </div>
    </section>
  );
}
