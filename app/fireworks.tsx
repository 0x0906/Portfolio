import { useEffect, useRef, type CSSProperties } from "react";
import { startFireworks } from "./firework-show";

const colors = ["#ff365f", "#ffae00", "#00bd99", "#8148ff", "#178bff", "#f04cc9"];
const shapes = ["tile", "diamond", "ribbon", "star", "tile", "dot", "long", "diamond"];

export default function Fireworks() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => startFireworks(canvas.current!), []);

  return (
    <div className="fireworks" aria-hidden="true">
      <canvas ref={canvas} />
      <div className="confetti">
        {Array.from({ length: 42 }, (_, i) => {
          const duration = 11 + (i * 17 + 7) % 12;
          const phase = (i * 47 + 31) % 97 / 97;
          const tumbleDuration = 1.1 + (i * 23 + 5) % 19 / 10;
          return (
            <span key={i} className={`confetti-piece ${shapes[i % shapes.length]}`} style={{
              "--position": 4 + (i * 73 + 19) % 93 + "%",
              "--fall": duration + "s",
              "--delay": -phase * duration + "s",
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
