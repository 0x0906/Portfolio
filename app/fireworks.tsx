import { useEffect, useRef, type CSSProperties } from "react";
import { startFireworks } from "./firework-show";
import { fallGroup } from "./fall-timing";
import NewYearPlane from "./new-year-plane";

const colors = ["#ff365f", "#ffae00", "#00bd99", "#8148ff", "#178bff", "#f04cc9"];
const shapes = ["tile", "diamond", "ribbon", "star", "tile", "dot", "long", "diamond"];

const papers = [...fallGroup(12, 12.8, 5), ...fallGroup(12, 18.3, 7), ...fallGroup(18, 15.6, 7)];

export default function Fireworks({ replay }: { replay: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => startFireworks(canvas.current!), [replay]);

  return (
    <div className="fireworks" aria-hidden="true">
      <canvas ref={canvas} />
      <NewYearPlane />
      <div className="confetti">
        {papers.map((timing, i) => {
          const tumbleDuration = 1.1 + (i * 23 + 5) % 19 / 10;
          return (
            <span key={i} className={`confetti-piece ${shapes[i % shapes.length]}`} style={{
              "--position": 4 + (i * 73 + 19) % 93 + "%",
              ...timing,
              "--tumble": tumbleDuration + "s",
              "--tumble-delay": -((i * 29 + 11) % 97) / 97 * tumbleDuration + "s",
              "--wind": (16 + i * 13 % 48) + "px",
              "--sway": 1.8 + i * 7 % 17 / 10 + "s",
              "--confetti": colors[i % colors.length],
              "--size": 8 + i * 7 % 10 + "px",
            } as CSSProperties}>
              <i />
            </span>
          );
        })}
      </div>
    </div>
  );
}
