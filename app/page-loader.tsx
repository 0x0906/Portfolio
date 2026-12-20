"use client";

import { useEffect, useState } from "react";
import { CatArt } from "./cat";

export function usePageLoad() {
  const [interactive, setInteractive] = useState(false);
  const [fonts, setFonts] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    setInteractive(true);

    function finishLoad() {
      setLoaded(true);
    }
    if (document.readyState === "complete") finishLoad();
    else window.addEventListener("load", finishLoad, { once: true });

    // FontFaceSet.ready also settles when the browser uses a fallback font.
    document.fonts.ready.then(() => {
      if (active) setFonts(true);
    });
    return () => {
      active = false;
      window.removeEventListener("load", finishLoad);
    };
  }, []);

  const checks = [interactive, fonts, loaded];
  const complete = checks.every(Boolean);

  useEffect(() => {
    if (!complete) return;
    // Let the browser paint the completed bar even on a warm cache.
    // Only the dismissal waits; every progress update reflects a real check.
    let timer: number;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => setReady(true), 220);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [complete]);

  return { ready, completed: checks.filter(Boolean).length, total: checks.length };
}

export function PageLoader({ completed, total }: ReturnType<typeof usePageLoad>) {
  return (
    <div className="page-loader">
      <div className="loader-panel">
        <CatArt />
        <div className="loader-track" role="progressbar" aria-label="Loading portfolio"
          aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}>
          <span style={{ transform: `scaleX(${completed / total})` }} />
        </div>
        <p role="status">{completed === total ? "Ready" : "Loading portfolio"} <span>{completed} / {total}</span></p>
      </div>
    </div>
  );
}
