import { useEffect, useRef } from "react";
import { startFireworks } from "./firework-show";
import { fallGroup, sprite, useFall, type FallSize } from "./fall-timing";
import NewYearPlane from "./new-year-plane";

const colors = ["#ff365f", "#ffae00", "#00bd99", "#8148ff", "#178bff", "#f04cc9"];
const shapes = ["tile", "diamond", "ribbon", "star", "tile", "dot", "long", "diamond"];

const papers = [...fallGroup(12, 12.8, 5), ...fallGroup(12, 18.3, 7), ...fallGroup(18, 15.6, 7)];

function confetti(view: FallSize) {
  const compact = view === "compact";
  return papers.slice(0, compact ? 24 : papers.length).map((timing, i) => {
    const shape = shapes[i % shapes.length];
    const color = colors[i % colors.length];
    const size = (8 + i * 7 % 10) * (compact ? .82 : 1);
    const period = 1.1 + (i * 23 + 5) % 19 / 10;
    return {
      ...timing,
      position: (4 + (i * 73 + 19) % 93) / 100,
      sway: 1.8 + i * 7 % 17 / 10,
      drift: 16 + i * 13 % 48,
      tumble: (i * 29 + 11) % 97 / 97 * period,
      spin: (i % 2 ? -1 : 1) * Math.PI / period,
      sprite: sprite(size * 2.6 + 4, ctx => {
        ctx.fillStyle = color;
        ctx.globalAlpha = compact ? .74 : .8;
        ctx.scale(size, size);
        ctx.beginPath();
        if (shape === "dot") ctx.arc(0, 0, .5, 0, Math.PI * 2);
        else if (shape === "star") {
          for (let j = 0; j < 10; j++) {
            const angle = Math.PI * j / 5;
            const radius = j % 2 ? .24 : .62;
            ctx.lineTo(Math.sin(angle) * radius, -Math.cos(angle) * radius);
          }
        } else if (shape === "ribbon") {
          const stripe = ctx.createLinearGradient(0, -1, 0, 1);
          stripe.addColorStop(0, color);
          stripe.addColorStop(.5, "#fff");
          stripe.addColorStop(1, color);
          ctx.fillStyle = stripe;
          ctx.roundRect(-.15, -1.25, .3, 2.5, .15);
        } else if (shape === "long") ctx.roundRect(-.31, -.95, .62, 1.9, .14);
        else if (shape === "diamond") ctx.rect(-.39, -.39, .78, .78);
        else ctx.rect(-.5, -.775, 1, 1.55);
        ctx.fill();
      }),
    };
  });
}

export default function Fireworks({ replay }: { replay: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = useFall(confetti);
  useEffect(() => startFireworks(canvas.current!), [replay]);

  return (
    <div className="fireworks" aria-hidden="true">
      <canvas className="rockets" ref={canvas} />
      <NewYearPlane />
      <canvas className="falling-layer" ref={paper} />
    </div>
  );
}
