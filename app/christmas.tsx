import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import ChristmasScene, { FlyingSleigh } from "./christmas-scene";
import { fallGroup, sprite, useFall, type FallSize } from "./fall-timing";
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

function snowSprite(size: number, faint: boolean) {
  return sprite(size + 6, ctx => {
    ctx.globalAlpha = faint ? .76 : size < 12 ? .94 : .84;
    ctx.shadowColor = "#4576a8";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    if (size < 12) {
      const r = size / 2;
      const fill = ctx.createRadialGradient(-.15 * r, -.25 * r, 0, 0, 0, r);
      fill.addColorStop(.3, "white");
      fill.addColorStop(.68, "#e3f3ff");
      fill.addColorStop(1, "#8dbbe1");
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.scale(size / 26, size / 26);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -11);
      ctx.moveTo(-3, -9);
      ctx.lineTo(0, -6);
      ctx.lineTo(3, -9);
      if (size >= 22) {
        ctx.moveTo(-2.6, -1.5);
        ctx.lineTo(0, -4);
        ctx.lineTo(2.6, -1.5);
      }
      ctx.rotate(Math.PI / 3);
    }
    ctx.strokeStyle = "#427eb6";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

function snow(view: FallSize) {
  const count = view === "compact" ? 13 : view === "medium" ? 19 : 30;
  const fine = view === "compact" ? 12 : view === "medium" ? 18 : 28;
  const sprites = new Map<number, HTMLCanvasElement>();
  return Array.from({ length: count + fine }, (_, index) => {
    const faint = index >= count;
    const i = faint ? index - count : index;
    const size = faint ? 3 + i % 4 : flakeSizes[i % flakeSizes.length];
    const timing = faint ? powder[i] : size >= 12 ? crystals[i / 3] : flakes[Math.floor(i * 2 / 3)];
    const key = faint ? -size : size;
    if (!sprites.has(key)) sprites.set(key, snowSprite(size, faint));
    return {
      ...timing,
      sprite: sprites.get(key)!,
      position: faint ? (i * .618 + .13) % 1 : flakePositions[i] / 100,
      drift: faint ? (i % 2 ? -1 : 1) * (9 + i * 7 % 24) : (i % 2 ? 1 : -1) * (12 + i % 7 * 4),
      sway: faint ? 2.6 + i % 6 * .45 : 3 + i % 5 * .6,
      spin: faint ? Math.PI : (i % 2 ? 1 : -1) * (90 + i % 4 * 43) * Math.PI / 180,
    };
  });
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
  const snowfall = useFall(snow);
  const sky = useRef<HTMLDivElement>(null);
  const lights = useRef<HTMLDivElement>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    if (!enabled) return;
    const stop = startFlights(sky.current!);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute("data-hidden", !entry.isIntersecting);
    });
    observer.observe(lights.current!);
    observer.observe(sky.current!.querySelector(".flying-sleigh")!);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [enabled]);

  return (
    <div className="christmas" aria-hidden="true">
      <div className="christmas-lights" ref={lights}>
        {Array.from({ length: 6 }, (_, row) => (
          <svg key={row} viewBox="0 0 320 56" fill="#15263b">
            <path d="M0 -4 Q160 56 320 -4" fill="none" stroke="#15263b" strokeWidth="2.5" />
            {bulbs.map(([x, y], i) => (
              <g key={x} transform={`translate(${x} ${y}) rotate(${(i - 2) * 7})`}
                color={colors[(row * bulbs.length + i) % colors.length]}
                style={{ "--blink-delay": -((row * 5 + i) % 7) * .37 + "s" } as CSSProperties}>
                <path d="M-4 0h8v6h2v2h2v11H6v3H3v2h-6v-2h-3v-3h-2V8h2V6h2z" />
                <g className="bulb" fill="currentColor">
                  <circle cy="14" r="15" opacity=".25" />
                  <path d="M-4 8h8v2h2v8H4v2H2v2h-4v-2h-2v-2h-2v-8h2z" />
                </g>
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
      <canvas className="falling-layer" ref={snowfall} />
    </div>
  );
}
