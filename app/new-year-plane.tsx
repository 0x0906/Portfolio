import { useEffect, useRef } from "react";
import { startFlights } from "./holiday-flights";
import { useMotion } from "./motion";

export default function NewYearPlane() {
  const sky = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion();

  useEffect(() => {
    if (enabled) return startFlights(sky.current!);
  }, [enabled]);

  return (
    <div className="new-year-sky" ref={sky}>
      <div className="flying-plane">
        <div className="plane-tow">
          <div className="plane-banner" />
          <svg viewBox="0 0 14 16" fill="none" stroke="#17223c" strokeWidth="1.1">
            <path d="M0 1L9 8H14M0 15L9 8" stroke="#fff4cc" strokeWidth="2" />
            <path d="M0 1L9 8H14M0 15L9 8" />
          </svg>
        </div>
        <svg className="plane-art" viewBox="0 0 78 46" shapeRendering="crispEdges" fill="#17223c">
          {/* Scarf, leather flight helmet and goggles */}
          <g className="pilot-scarf">
            <path d="M15 7h7v2h6v3h8v6h-9v-3h-7v-3h-5z" />
            <path fill="#f24238" d="M16 8h5v2h6v3h8v3h-7v-2h-7v-3h-5z" />
          </g>
          <path d="M34 1h9v2h3v3h2v5h1v4h-2v3h-3v4H29v-5h3v-3h-2V6h2V3h2z" />
          <path fill="#94452b" d="M35 3h7v1h3v3H32V6h2V4h1zM32 9h4v6h-3v-2h-1z" />
          <path fill="#f2a558" d="M35 4h5v1h-5zM32 7h5v2h-5z" />
          <path fill="#ffcc93" d="M36 11h3v1h7v1h2v2h-2v2h-4v2h-5v-3h-3v-4h2z" />
          <path fill="#ec855d" d="M37 14h3v2h-3z" />
          <path d="M41 14h2v1h3v1h-4v-1h-1zM36 6h11v6H36z" />
          <path fill="#65caef" d="M38 7h4v4h-4zM44 7h3v4h-3z" />
          <path fill="#fff" d="M38 7h2v2h-2zM44 7h2v2h-2z" />
          <path fill="#eb3933" d="M31 17h8v2h4v2H31z" />
          <g className="pilot-hand">
            <path d="M24 12h5v2h2v4h-1v4h-4v-4h-2z" />
            <path fill="#ffcc93" d="M25 13h3v2h2v2h-5z" />
            <path fill="#ffb127" d="M27 18h2v3h-2z" />
          </g>
          {/* Windscreen, wheels and tail */}
          <path d="M49 13h4v2h2v2h2v6h-8z" />
          <path fill="#8ae4fa" d="M50 14h2v2h2v2h1v3h-5z" />
          <path d="M45 31h3v3h2v3h5v-4h2v-3h3v5h-2v3h-2v5h-2v2h-6v-2h-2v-5h2v-2h-3zM13 23h2v4h3v4h-5z" />
          <path fill="#aabccc" d="M49 39h4v3h-4zM14 28h2v2h-2z" />
          <path d="M3 10h8v2h3v3h2v3h11v2h21v-1h7v-2h9v2h3v3h3v7h-3v3h-5v2H36v-2h-9v-2h-6v-2h-6v-2H9v-2H1v-4h4v-4H3z" />
          <path fill="#ee392f" d="M5 12h5v2h3v3h2v3h10v2h25v-1h7v-2h6v2h3v9h-5v2H37v-2H28v-2h-6v-2h-6v-2h-5v-2H7v-6H5z" />
          <path fill="#a81932" d="M30 28h34v2h-3v2H37v-2h-7z" />
          <path fill="#ffda51" d="M6 14h5v2H6zM3 21h13v2H3zM16 22h9v1h36v3H25v-1h-9z" />
          <path fill="#fff6cd" d="M28 23h30v1H28zM60 20h3v8h-3z" />
          {/* Wing and propeller */}
          <path d="M36 25h21v3h-3v2h-3v2h-4v2h-4v2h-5v2H24v-4h3v-2h3v-2h3v-3h3z" />
          <path fill="#f79522" d="M37 27h16v1h-4v2h-4v2h-4v2h-5v2h-9v-1h3v-2h3v-2h2v-2h2z" />
          <path fill="#ffdf5b" d="M37 27h13v1h-6v2h-5v2h-5v-1h1v-2h2z" />
          <path fill="#fff" d="M37 27h6v1h-6z" />
          <path d="M64 19h4v3h4v7h-4v3h-4z" />
          <path fill="#8ca8c0" d="M65 21h2v9h-2z" />
          <g className="plane-propeller">
            <path d="M70 10h4v9h-1v12h1v10h-4V31h1V19h-1z" />
            <path fill="#ffd24b" d="M70 12h4v3h-4zM70 36h4v3h-4z" />
          </g>
          <path d="M69 22h6v2h2v3h-2v2h-6z" />
          <path fill="#ffb92e" d="M70 23h4v2h2v1h-2v2h-4z" />
        </svg>
      </div>
    </div>
  );
}
