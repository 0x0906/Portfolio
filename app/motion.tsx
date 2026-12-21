"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PageLoader, usePageLoad } from "./page-loader";

const key = "portfolio-motion";
const Motion = createContext({ ready: false, enabled: false, toggle: () => {} });
export const useMotion = () => useContext(Motion);

export function MotionProvider({ children }: { children: ReactNode }) {
  const load = usePageLoad();
  const dialog = useRef<HTMLDialogElement>(null);
  const [enabled, setEnabled] = useState(false);

  function apply(value: boolean) {
    document.documentElement.dataset.motion = value ? "on" : "off";
    setEnabled(value);
  }

  // Apply motion preferences before the first frame without the loader.
  useLayoutEffect(() => {
    if (!load.ready) return;
    delete document.documentElement.dataset.booting;
    const popup = dialog.current!;
    const system = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      let saved = null;
      try {
        saved = localStorage.getItem(key);
      } catch {
        // Private browsing may block storage.
      }
      const hasChoice = saved === "on" || saved === "off";
      apply(hasChoice ? saved === "on" : !system.matches);
      if (!hasChoice && system.matches) {
        if (!popup.open) popup.showModal();
      } else {
        popup.close();
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) sync();
    }
    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [load.ready]);

  function choose(play: boolean) {
    dialog.current?.close();
    apply(play);
    try {
      localStorage.setItem(key, play ? "on" : "off");
    } catch {
      // The current page still responds when storage is unavailable.
    }
  }

  return (
    <Motion.Provider value={{ ready: load.ready, enabled, toggle: () => choose(!enabled) }}>
      {!load.ready && <PageLoader {...load} />}
      {children}
      <dialog ref={dialog} className="motion-prompt" aria-labelledby="motion-title"
        aria-describedby="motion-description" onCancel={() => choose(false)}>
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="currentColor" d="M3 4h3v2h4v3h12V6h4V4h3v20h-3v3H6v-3H3z"/>
          <path fill="white" d="M6 13h8v8H6zM18 13h8v8h-8z"/>
          <path fill="currentColor" d="M10 15h3v4h-3zM22 15h3v4h-3z"/>
          <path fill="#ff9d91" d="M14 21h4v2h-4z"/>
        </svg>
        <h2 id="motion-title">Play animations?</h2>
        <p id="motion-description">Your browser prefers reduced motion, so animations are paused. You can change this anytime below the introduction.</p>
        <div>
          <button type="button" onClick={() => choose(false)}>Keep paused</button>
          <button type="button" onClick={() => choose(true)}>Play animations</button>
        </div>
      </dialog>
    </Motion.Provider>
  );
}
