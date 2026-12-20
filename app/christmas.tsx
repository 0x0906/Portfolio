import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import ChristmasScene, { FlyingSleigh } from "./christmas-scene";
import { fallGroup } from "./fall-timing";
import { startFlights } from "./holiday-flights";
import { useMotion } from "./motion";

const bulbs = [
  [32, 7], [96, 21], [160, 26], [224, 21], [288, 7],
];
const colors = ["#ff5148", "#ffc439", "#19ad80", "#ffac39", "#eb475b", "#40b8eb"];
const giftWraps = [
  ["#ed324b", "#ffdb59"], ["#0a9971", "#ffefae"],
  ["#4479de", "#f1f8ff"], ["#ffba36", "#de2248"],
];
const flakeSizes = [20, 7, 5, 26, 9, 5, 16, 7, 9, 23, 5, 7, 18, 9, 5];
// The first 13 flakes on phones contain five crystals and eight powder flakes.
const crystals = [...fallGroup(5, 12.4, 3, .25), ...fallGroup(5, 12.4, 3, .75)];
const flakes = [...fallGroup(8, 10.3, 3), ...fallGroup(12, 11.2, 7)];
const powder = [...fallGroup(12, 15.7, 5), ...fallGroup(16, 18.6, 7)];
const flakePositions = [9, 81, 45, 71, 20, 59, 34, 96, 4, 91, 63, 27, 53, 14, 74, 82, 88, 2, 62, 31, 68, 16, 43, 99, 24, 78, 6, 46, 38, 85];

function CrystalShape({ detailed }: { detailed: boolean }) {
  return (
    <g id={detailed ? "snow-branched" : "snow-simple"}>
      {[0, 60, 120, 180, 240, 300].map(angle => (
        <path key={angle} transform={`rotate(${angle})`}
          d={detailed
            ? "M0 0V-11 M-3 -9L0 -6L3 -9 M-2.6 -1.5L0 -4L2.6 -1.5"
            : "M0 0V-11 M-3.5 -8.5L0 -5L3.5 -8.5"} />
      ))}
    </g>
  );
}

export default function Christmas() {
  return (
    <>
      <ChristmasScene />
      {createPortal(<ChristmasOverlay />, document.body)}
    </>
  );
}

function ChristmasOverlay() {
  const sky = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    if (enabled) return startFlights(sky.current!);
  }, [enabled]);

  return (
    <div className="christmas" aria-hidden="true">
      <div className="christmas-lights">
        {Array.from({ length: 6 }, (_, row) => (
          <svg key={row} viewBox="0 0 320 56" fill="#15263b">
            <path d="M0 -4 Q160 56 320 -4" fill="none" stroke="#15263b" strokeWidth="2.5" />
            {bulbs.map(([x, y], i) => (
              <g key={x} transform={`translate(${x} ${y}) rotate(${(i - 2) * 7})`}
                color={colors[(row * bulbs.length + i) % colors.length]}
                style={{ "--blink-delay": -((row * 5 + i) % 7) * .37 + "s" } as CSSProperties}>
                <circle className="bulb-glow" cy="14" r="15" fill="currentColor" />
                <path d="M-4 0h8v6h2v2h2v11H6v3H3v2h-6v-2h-3v-3h-2V8h2V6h2z" />
                <path className="bulb" fill="currentColor"
                  d="M-4 8h8v2h2v8H4v2H2v2h-4v-2h-2v-2h-2v-8h2z" />
                <path fill="#fff" d="M-4 11h3v5h-3z" />
              </g>
            ))}
          </svg>
        ))}
      </div>
      <div className="christmas-sky" ref={sky}>
        {giftWraps.map(([paper, ribbon]) => (
          <div key={paper} className="sleigh-gift">
            <svg viewBox="0 0 18 18" shapeRendering="crispEdges">
              <path fill="#16243c" d="M0 5h4V4H3V1h5v2h2V1h5v3h-1v1h4v6h-1v7H1v-7H0z"/>
              <path fill={paper} d="M1 6h16v4H1zM2 11h14v6H2z"/>
              <path fill="#fff" opacity=".4" d="M2 6h13v1H2zM3 12h1v4H3z"/>
              <path fill={ribbon} d="M4 2h3v1h1v2H6V4H4zM11 2h3v2h-2v1h-2V3h1zM7 5h4v12H7z"/>
              <path fill="#16243c" opacity=".23" d="M2 10h14v2H2z"/>
            </svg>
          </div>
        ))}
        <FlyingSleigh />
      </div>
      <div className="snowfall">
        <svg width="0" height="0">
          <defs>
            <CrystalShape detailed />
            <CrystalShape detailed={false} />
          </defs>
        </svg>
        {flakePositions.map((position, i) => {
          const size = flakeSizes[i % flakeSizes.length];
          const shape = size >= 22 ? "#snow-branched" : "#snow-simple";
          const timing = size >= 12 ? crystals[i / 3] : flakes[Math.floor(i * 2 / 3)];
          return (
            <span key={i} className={size >= 12 ? "snow-crystal" : "snow-powder"} style={{
              "--position": position + "%",
              width: size,
              height: size,
              ...timing,
              "--sway": (3 + i % 5 * .6) + "s",
              "--drift": (i % 2 ? 1 : -1) * (12 + i % 7 * 4) + "px",
              "--spin": (i % 2 ? 1 : -1) * (90 + i % 4 * 43) + "deg",
            } as CSSProperties}>
              {size >= 12 && (
                <svg viewBox="-13 -13 26 26" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <use href={shape} stroke="#427eb6" strokeWidth="3.4" />
                  <use href={shape} stroke="#fff" strokeWidth="2" />
                </svg>
              )}
            </span>
          );
        })}
        {Array.from({ length: 28 }, (_, i) => {
          const size = 3 + i % 4;
          return (
            <i key={i} className="snow-powder" style={{
              "--position": (i * 61.8 + 13) % 100 + "%",
              width: size,
              height: size,
              ...powder[i],
              "--sway": (2.6 + i % 6 * .45) + "s",
              "--drift": (i % 2 ? -1 : 1) * (9 + i * 7 % 24) + "px",
              "--spin": "180deg",
            } as CSSProperties} />
          );
        })}
      </div>
    </div>
  );
}
