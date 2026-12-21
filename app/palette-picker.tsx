"use client";

import { useEffect, useRef, useState } from "react";
import { defaultPalette, paletteKey, palettes, type Palette } from "./palettes";
import { useMotion } from "./motion";

function PaintBox() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="var(--ink)" d="M2 6h2V4h3V2h10v2h3v2h2v3h1v6h-2v2h-6v2h1v3H7v-2H4v-2H2v-3H1V9h1z"/>
      <path fill="var(--paper)" d="M4 7h2V5h3V4h7v2h3v2h2v7h-7v2h-1v3H8v-2H6v-2H4v-2H3v-4h1z"/>
      <path fill="var(--primary)" d="M5 10h4v4H5z"/>
      <path fill="var(--accent)" d="M10 6h4v4h-4z"/>
      <path fill="#ee7167" d="M16 9h3v4h-3z"/>
      <path fill="var(--ink)" d="M9 15h3v3H9z"/>
    </svg>
  );
}

export default function PalettePicker({ onPreview }: { onPreview: () => void }) {
  const { ready } = useMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const saved = useRef<Palette>(defaultPalette);
  const [choice, setChoice] = useState<Palette>(defaultPalette);

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [choice]);

  useEffect(() => {
    if (!ready) return;
    const current = document.documentElement.dataset.palette as Palette;
    saved.current = current;
    setChoice(current);
    try {
      if (localStorage.getItem(paletteKey) === current) return;
    } catch {
      // The picker remains available even if storage is blocked.
      return;
    }
    const motion = document.querySelector<HTMLDialogElement>(".motion-prompt");
    function welcome() {
      if (!document.querySelector("dialog[open]")) dialog.current?.showModal();
    }
    const frame = requestAnimationFrame(() => {
      if (motion?.open) motion.addEventListener("close", welcome, { once: true });
      else welcome();
    });
    return () => {
      cancelAnimationFrame(frame);
      motion?.removeEventListener("close", welcome);
    };
  }, [ready]);

  function preview(value: Palette) {
    setChoice(value);
    document.documentElement.dataset.palette = value;
    onPreview();
  }

  function close(save: boolean) {
    if (save) saved.current = choice;
    else preview(saved.current);
    try {
      localStorage.setItem(paletteKey, saved.current);
    } catch {
      // Keep the selected palette for this visit.
    }
    dialog.current?.close();
  }

  return (
    <>
      <button type="button" className="paint-button" aria-label="Change colors"
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <PaintBox /><span>Colors</span>
      </button>
      <dialog className="palette-picker" ref={dialog} aria-labelledby="palette-title"
        onCancel={event => { event.preventDefault(); close(false); }}
        onClick={event => { if (event.target === event.currentTarget) close(false); }}>
        <div className="palette-panel">
          <button className="palette-close" type="button" aria-label="Close without saving" onClick={() => close(false)}>×</button>
          <PaintBox />
          <h2 id="palette-title">Pick your colors</h2>
          <p>Try a palette to preview it on the page.</p>
          <div className="palette-grid">
            {(Object.keys(palettes) as Palette[]).map(id => (
              <button key={id} type="button" className="palette-option" data-palette={id}
                aria-pressed={id === choice} onClick={() => preview(id)}>
                <span className="swatches" aria-hidden="true" />
                {palettes[id]}
              </button>
            ))}
          </div>
          <button className="palette-save" type="button" onClick={() => close(true)}>Save colors</button>
        </div>
      </dialog>
    </>
  );
}
