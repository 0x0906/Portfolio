import dynamic from "next/dynamic";
import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useMotion } from "./motion";
import { startFlights } from "./halloween-flights";
import "./halloween.css";

const HalloweenSmoke = dynamic(() => import("./halloween-smoke"));

export function Pumpkin() {
  return (
    <svg viewBox="0 0 32 29" shapeRendering="crispEdges" fill="#26162e" aria-hidden="true">
      <path d="M13 6V2h3V0h6v4h-3v2h7v2h3v3h2v3h1v8h-2v3h-3v2h-4v2H9v-2H5v-2H2v-3H0v-9h2v-3h3V8h3V6z"/>
      <path fill="#9db447" d="M15 4h2V2h3v1h-3v4h-2z"/>
      <path fill="#e55211" d="M7 9h5V8h8v1h5v2h3v3h2v7h-2v3h-4v1h-4v2h-8v-2H7v-2H4v-2H2v-7h2v-3h3z"/>
      <path fill="#ff8c19" d="M12 9h8v2h4v3h2v7h-3v2h-5v2h-5v-2H9v-3H6v-7h3v-2h3z"/>
      <path fill="#ffc250" d="M4 14h2v-3h3v2H6v4H4zM11 10h4v2h-4z"/>
      <path d="M6 13h3v1h2v1h2v3H6zM26 13h-3v1h-2v1h-2v3h7zM8 19h3v2h3v-1h4v1h3v-2h3v3h-3v2H11v-2H8z"/>
      <path className="candle" fill="#fff68c" d="M7 15h2v1h2v1H7zM25 15h-2v1h-2v1h4zM12 22h4v1h-4zM18 22h2v1h-2z"/>
    </svg>
  );
}

function Bat() {
  return (
    <svg viewBox="0 0 40 18" fill="#271b42" shapeRendering="crispEdges">
      <g className="wings">
        <path d="M17 8h-4V5h-3V3H5V1H0v4h3v4h2v4h3v-2h5v3h4zM23 8h4V5h3V3h5V1h5v4h-3v4h-2v4h-3v-2h-5v3h-4z"/>
        <path fill="#69418f" d="M4 5h4v2h4v2H7V7H4zM36 5h-4v2h-4v2h5V7h3z"/>
      </g>
      <path d="M15 3h2v2h2v1h2V5h2V3h2v10h-2v3h-6v-3h-2z"/>
      <path fill="#ffb841" d="M17 8h2v2h-2zM21 8h2v2h-2z"/>
    </svg>
  );
}

function Cobwebs() {
  return (
    <div className="cobwebs">
      {[0, 1].map(side => (
        <svg key={side} viewBox="0 0 120 100" fill="none" stroke="currentColor">
          <path d="M0 0 120 21M0 0 83 47M0 0 46 76M0 0 16 100"/>
          <path d="M21 0Q19 3 21 4Q16 5 16 9Q10 9 9 15Q4 13 3 18L0 17
            M43 0Q37 3 39 7Q29 7 29 16Q19 15 17 28Q8 25 6 36Q4 33 0 34
            M72 0Q61 6 64 11Q49 11 47 27Q31 26 28 46Q13 43 10 62Q6 55 0 56
            M113 0Q95 6 99 17Q75 16 72 41Q51 39 42 69Q21 63 15 94Q10 85 0 86"/>
        </svg>
      ))}
      <div className="web-spider">
        <svg viewBox="0 0 32 24" fill="#21152f" shapeRendering="crispEdges">
          <path d="M10 3h2V1h8v2h2v6h2v9h-3v2H11v-2H8V9h2z"/>
          <path d="M10 9H6V6H4V2h2v3h2v2h2zM8 12H4V9H1V6h3v2h2v2h2zM9 13H3v2H0v5h2v-4h3v-1h4zM11 17H6v2H4v5h2v-4h2v-1h3z
            M22 9h4V6h2V2h-2v3h-2v2h-2zM24 12h4V9h3V6h-3v2h-2v2h-2zM23 13h6v2h3v5h-2v-4h-3v-1h-4zM21 17h5v2h2v5h-2v-4h-2v-1h-3z"/>
          <path fill="#794d9f" d="M12 4h5v2h-3v2h-2z"/>
          <path fill="#ff5632" d="M11 12h4v3h-4zM17 12h4v3h-4z"/>
          <path fill="#fff3d8" d="M12 18h2v4h-2zM18 18h2v4h-2z"/>
        </svg>
      </div>
    </div>
  );
}

function Shadow() {
  return (
    <svg className="shadow-visitor" viewBox="0 0 100 112" fill="#100c20" shapeRendering="crispEdges">
      {/* Ragged wisps join the silhouette to the edge of the screen. */}
      <path fill="#382453" d="M100 0v112h-8v-7h-9v-4H67v-4H54v-5H40v-5H29v-5h-7v-6h-9v-5h13v3h9v-5h-6V60h-7V50h-6v-8h-5v-8H8v-6h5v5h7v5h7V26h7v-6h9v-4h11v-5h14V6h12V3h6v6h-6v4H69v4h16v-4h8V5h4V0z"/>
      <path d="M100 3v105h-5v-8H81v-3H66v-5H52v-5H38v-6h-7v-4h9v-4h-6v-5H24V57h-3v-9h-3v-6h8v4h6V36h-7v-4h-6v-5h-5v-8h4v5h6v3h9v3h7v-7h8v-4h12v-4h8v4h10v-3h12v-4h6V3z"/>
      <path fill="#251937" d="M48 24h12v-2h16v2H65v2H53v4h-8v5h-3v-7h6zM64 79h10v-5h9v-6h5v9H78v5H64zM15 55h-3v-4H7v-5h6v3h2zM27 89h-5v-3h-6v-4h9v3h2z"/>
      <g transform="rotate(-12 55 50)">
        <g className="shadow-gaze">
          <path fill="#ff531b" d="M29 36h6v3h6v3h6v3h5v7H41v-2h-6v-3h-4v-5h-2zM82 36h-6v3h-6v3h-6v3h-5v7h11v-2h6v-3h4v-5h2z"/>
          <path fill="#ffdf70" d="M33 41h4v2h5v3h5v2h2v2h-8v-2h-5v-3h-3zM78 41h-4v2h-5v3h-5v2h-2v2h8v-2h5v-3h3z"/>
          <path d="M41 42h2v7h-2zM68 42h2v7h-2z"/>
        </g>
        <path fill="#ffc775" d="M32 54h4v3h6v3h8v2h12v-2h8v-3h6v-3h4v4h-3v4h-4v4h-5v3H44v-3h-5v-4h-4v-4h-3z"/>
        <path d="M39 57h2v6h-2zM45 60h2v6h-2zM52 61h2v5h-2zM59 61h2v6h-2zM66 60h2v5h-2zM72 57h2v6h-2zM48 66h2v4h-2zM56 65h2v5h-2zM63 67h2v4h-2z"/>
      </g>
      {/* Long fingers curl back around the edge. */}
      <path d="M100 72H89v-3H77v3H66v4h-6v5h-3v8h4v-4h5v-3h8v3h-5v5h-3v9h4v-5h4v-3h9v3h-4v5h-2v9h4v-5h4v-4h8v6h7z"/>
      <path fill="#513664" d="M61 81h3v-4h5v-3h9v-2h9v3h-8v2h-9v3h-5v3h-4zM70 90h4v-4h6v-3h10v3h-9v2h-6v4h-5zM81 99h3v-4h7v-3h6v3h-5v2h-7v3h-4z"/>
    </svg>
  );
}

function Witch() {
  return (
    <svg viewBox="0 0 66 48" fill="#1d132e" shapeRendering="crispEdges">
      <g className="broom-sparks" fill="#ffac34">
        <path d="M-5 29h2v2h-2zM-11 37h2v2h-2zM-3 43h2v2h-2z"/>
        <path fill="#ffdf73" d="M-17 31h1v3h-1zM-18 32h3v1h-3zM-7 40h1v1h-1z"/>
      </g>
      <g transform="rotate(-7 35 32)">
        <path d="M0 26h9v1h5v2h4v1h46v3H18v2h-4v2H8v1H0v-3h3v-2H1v-3h2v-2H0z"/>
        <path fill="#a95a29" d="M4 28h5v1h5v1h2v3h-3v2H8v1H4v-2h2v-2H3v-1h4zM18 31h45v1H18z"/>
        <path fill="#f8b340" d="M6 29h5v1H6zM4 32h8v1H4zM6 35h4v1H6zM15 29h2v6h-2z"/>
      </g>
      <path d="M29 29h16v5h-2v5h-3v3h4v-1h3v4H34v-5h2v-6h-7z"/>
      <path fill="#f79038" d="M37 35h5v2h-5zM36 39h4v1h-4z"/>
      <path d="M35 18h7v4h3v2h3v2h4v5h-7v-2h-4v2H29v-6h3v-4h3z"/>
      <path fill="#ffcb83" d="M48 27h3v3h-3z"/>
      <g className="witch-cloak">
        <path d="M37 18H27v2h-6v2H11v3h5v2h5v2h-5v2h12v-1h7v-4h3z"/>
        <path fill="var(--cloak)" d="M34 21h-6v1h-6v2h-6v1h9v2h-3v2h6v-2h4z"/>
      </g>
      <path d="M31 12h15v4h3v2h-3v4h-8v-2h-6v-3h-5v-3z"/>
      <path fill="#ffd598" d="M38 14h7v3h2v1h-3v2h-5z"/>
      <path d="M42 15h2v3h-2z"/>
      <path fill="#da552c" d="M29 14h10v4h-3v2h-5v-2h-7v-2h5z"/>
      <path d="M22 13h6v-2h3V8h3V5h-2V3h-5V1h12v2h3v3h2v5h5v1h4v3H22z"/>
      <path fill="var(--cloak)" d="M34 2h4v2h3v5h-7V7h2V4h-2zM25 13h24v1H25z"/>
      <path fill="#ff802d" d="M32 9h12v2H32z"/>
      <path fill="#ffe562" d="M38 8h3v4h-3z"/>
    </svg>
  );
}

export default function Halloween({ swarm }: { swarm: number }) {
  const sky = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    if (enabled) return startFlights(sky.current!);
  }, [enabled]);

  return (
    <div className="halloween" aria-hidden="true">
      <HalloweenSmoke />
      <div className="haunting">
        <svg className="storm-forks" viewBox="0 0 160 26" fill="none" stroke="#f6e4ff" strokeWidth=".32">
          <path d="M41 -1 38 4 33 6 34 8 27 11 25 15 18 18 13 25M33 6 28 5 21 8 18 7 12 9M26 13 28 17 26 21"/>
          <path d="M103 -1 109 3 113 3 112 5 118 9 120 14 127 16 130 23M112 5 118 4 122 6 127 4 136 5M120 14 116 17 116 21"/>
        </svg>
        <Shadow />
        <Shadow />
      </div>
      <Cobwebs />
      {createPortal(
        <div className="halloween-lanterns" aria-hidden="true">
          <div className="lantern"><Pumpkin /></div>
          <div className="lantern"><Pumpkin /></div>
        </div>,
        document.body,
      )}
      <div className="halloween-sky" ref={sky}>
        {[0, 1].map(i => (
          <svg key={i} className="ghost" viewBox="0 0 24 26" shapeRendering="crispEdges">
            <path fill="#c2b3e6" stroke="#43315e" strokeWidth="1.3"
              d="M2 23v-7h2V8h2V4h3V2h9v2h3v4h1v9h-2v6h-2v-3h-3v5h-3v-4H9v-2H7v3H5v1z"/>
            <path fill="#fffbf1" d="M6 17V9h2V5h3V4h6v2h2v10h-2v2h-3v3h-1v-3h-3v-2H8v1z"/>
            <path fill="#241733" d="M8 9h4v4h-2v2H8zM15 9h4v6h-2v-2h-2zM12 15h3v4h-3z"/>
          </svg>
        ))}
        {[40, 30, 24, 34].map((width, i) => (
          <div className="bat" key={width} style={{ width, "--beat": (245 + i * 28) + "ms" } as CSSProperties}><Bat /></div>
        ))}
        <div className="flying-witch"><Witch /></div>
        <div className="flying-witch"><Witch /></div>
        {swarm > 0 && <div key={swarm} className="swarm">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{
              "--escape": ((i % 2 ? -1 : 1) * (18 + i * 5)) + "vw",
              animationDelay: (i * .05) + "s",
            } as CSSProperties}><Bat /></div>
          ))}
        </div>}
      </div>
    </div>
  );
}
