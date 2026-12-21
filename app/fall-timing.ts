import { useEffect, useRef } from "react";
import { useMotion } from "./motion";

// Each speed has a complete set of staggered starts, even on small screens.
// A stride coprime to the count spreads consecutive arrivals across the page.
export function fallGroup(count: number, seconds: number, stride: number, offset = .5) {
  return Array.from({ length: count }, (_, i) => {
    const slot = (i * stride) % count;
    const jitter = ((i * 7) % 11 - 5) * .025;
    return {
      seconds,
      phase: (slot + offset + jitter) * seconds / count,
    };
  });
}

export type Particle = {
  seconds: number;
  phase: number;
  position: number;
  sway: number;
  drift: number;
  spin: number;
  sprite: HTMLCanvasElement;
  tumble?: number;
};

// Paint each small sprite once at double resolution, including its soft edges.
export function sprite(size: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const image = document.createElement("canvas");
  image.width = image.height = Math.ceil(size * 2);
  const ctx = image.getContext("2d")!;
  ctx.translate(image.width / 2, image.height / 2);
  ctx.scale(2, 2);
  paint(ctx);
  return image;
}

export type FallSize = "compact" | "medium" | "large";

// One clock and one drawing surface for the whole foreground layer.
export function useFall(create: (size: FallSize) => Particle[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { enabled } = useMotion();

  useEffect(() => {
    if (!enabled) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0, height = 0, scale = 1;
    let size: FallSize | undefined;
    let particles: Particle[] = [];
    let frame = 0, previous = 0, time = 0;

    const resize = ([entry]: ResizeObserverEntry[]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      scale = Math.min(devicePixelRatio, 2, Math.sqrt(1_600_000 / (w * h)));
      const pixelWidth = Math.round(w * scale), pixelHeight = Math.round(h * scale);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      const nextSize = w <= 760 || h <= 500 ? "compact" : w <= 1024 ? "medium" : "large";
      if (size !== nextSize) {
        size = nextSize;
        particles = create(size);
      }
      // Resizing clears the backing store. Repaint before the browser presents it.
      paint();
    };
    const paint = () => {
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        const age = time + p.phase;
        const progress = age / p.seconds % 1;
        const sway = Math.cos(Math.PI * age / p.sway);
        const x = width * p.position - sway * Math.sign(p.drift) * Math.min(Math.abs(p.drift), width * .05);
        const y = (height + 64) * progress - 32;
        const rotation = p.tumble !== undefined ? p.spin * (age + p.tumble) : p.spin * progress;
        const cos = Math.cos(rotation), sin = Math.sin(rotation);
        const tilt = p.tumble !== undefined ? .8 + .2 * Math.cos(2 * rotation) : .95 + .05 * sway;
        ctx.setTransform(cos * scale, sin * scale, -sin * tilt * scale, cos * tilt * scale, x * scale, y * scale);
        const size = p.sprite.width / 2;
        ctx.drawImage(p.sprite, -size / 2, -size / 2, size, size);
      }
    };
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const elapsed = now - previous;
      if (!width || elapsed < 14) return;
      previous = now;
      time += Math.min(elapsed, 64) / 1000;
      paint();
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (document.hidden || document.querySelector("dialog[open]")) return;
      previous = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    };
    const bounds = new ResizeObserver(resize);
    bounds.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("toggle", sync, true);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("toggle", sync, true);
    };
  }, [create, enabled]);
  return ref;
}
