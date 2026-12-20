"use client";

import HolidayHat from "./holiday-hat";

export function CatArt({ pets = 0 }: { pets?: number }) {
  return (
    <svg viewBox="0 0 80 56" fill="var(--cat-fur)" shapeRendering="crispEdges" aria-hidden="true">
      {pets > 0 && (
        <g key={"burst" + pets} className="burst" fill="#ff4431">
          <path d="M0 7h3v2h2V7h3v5H6v2H4v1H3v-2H1v-2H0z"/>
          <path d="M70 12h3v2h2v-2h3v5h-2v2h-2v1h-1v-2h-2v-2h-1z"/>
        </g>
      )}
      <g className="face" key={pets}>
        <path d="M14 39V23h2V4h4v2h3v2h3v2h3v2h3v-1h16v1h3v-2h3V8h3V6h3V4h4v19h2v16h-2v4h-4v3H20v-3h-4v-4z"/>
        <path fill="#f89889" d="M19 10h2v2h3v2h3v1h-4v2h-4zM61 10h-2v2h-3v2h-3v1h4v2h4z"/>
        <path d="M5 28h6v1h9v2h-9v-1H5zM3 36h7v-1h8v2h-8v1H3zM75 28h-6v1h-9v2h9v-1h6zM77 36h-7v-1h-8v2h8v1h7z"/>
        {pets ? (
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
        {pets > 0 && <path className="heart" fill="#ff4431" d="M34 0h4v2h4V0h4v2h2v5h-2v2h-2v2h-2v2h-4v-2h-2V9h-2V7h-2V2h2z"/>}
      </g>
      <g className="paw">
        <path d="M17 46h3v-3h13v3h2v6h-2v2H19v-2h-2z"/>
        <path fill="#63625e" d="M22 49h1v5h-1zM28 49h1v5h-1z"/>
      </g>
      <path d="M45 46h2v-3h13v3h3v6h-2v2H47v-2h-2z"/>
      <path fill="#63625e" d="M51 49h1v5h-1zM57 49h1v5h-1z"/>
    </svg>
  );
}

export default function Cat({ pets, onPet }: { pets: number; onPet: () => void }) {
  return (
    <button type="button" className="cat" aria-label="Pet the cat"
      data-happy={pets > 0} onClick={onPet}>
      <CatArt pets={pets} />
      <span aria-hidden="true">{pets ? "Purr!" : "Pet me"}
        <svg className="pet-arrow" viewBox="0 0 64 36" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 3C60 26 33 32 5 24M14 15 4 24 13 34"/>
        </svg>
      </span>
    </button>
  );
}
