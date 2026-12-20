import { useEffect, useRef } from "react";
import { useMotion } from "./motion";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

// Build a seamless field once. Sampling it at several scales gives the smoke
// both broad currents and fine detail without calculating noise per frame.
function makeField() {
  const field = new Float32Array(256 * 256);
  for (let size = 4; size <= 128; size *= 2) {
    const grid = Float32Array.from({ length: size * size }, () => Math.random() * 2 - 1);
    const weight = (4 / size) ** .84;
    for (let y = 0; y < 256; y++) {
      const v = y * size / 256;
      const row = Math.floor(v) * size;
      const next = (row + size) % grid.length;
      const fy = smooth(v % 1);
      for (let x = 0; x < 256; x++) {
        const u = x * size / 256;
        const col = Math.floor(u);
        const right = (col + 1) % size;
        const fx = smooth(u % 1);
        const a = grid[row + col] * (1 - fx) + grid[row + right] * fx;
        const b = grid[next + col] * (1 - fx) + grid[next + right] * fx;
        field[y * 256 + x] += weight * (a + (b - a) * fy);
      }
    }
  }
  return (x: number, y: number) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const left = ix & 255, right = (ix + 1) & 255;
    const row = (iy & 255) * 256, next = (row + 256) & 65535;
    const a = field[row + left] * (1 - fx) + field[row + right] * fx;
    const b = field[next + left] * (1 - fx) + field[next + right] * fx;
    return a + (b - a) * fy;
  };
}

type Plume = {
  x: number; y: number;
  dx: number; dy: number;
  age: number;
  thickness: number; opacity: number; seed: number;
};

// The sources take turns emitting smoke. A plume spreads and loses density
// as it rises, then its next pass starts at a different point.
function plume(source: number, age = 0): Plume {
  const sign = Math.random() < .5 ? -1 : 1;
  const side = sign > 0 ? 0 : 1;
  const paths = [
    { x: .02 + Math.random() * .12, y: 1.04, dx: .32, dy: -.41 },
    { x: 1.04, y: .69 + Math.random() * .24, dx: -.27, dy: -.48 },
    { x: side, y: .22 + Math.random() * .16, dx: sign * .48, dy: -.33 },
    { x: .5, y: .55 + Math.random() * .22, dx: sign * .6, dy: -.18 },
  ];
  return {
    ...paths[source], age,
    thickness: source === 3 ? .13 : .16 + Math.random() * .05,
    opacity: [.57, .54, .48, .22][source], seed: Math.random() * 256,
  };
}

function paintPlume(image: ImageData, noise: ReturnType<typeof makeField>, p: Plume) {
  const { width, height, data } = image;
  const { age, seed } = p;
  const cx = (p.x + p.dx * age) * width;
  const cy = (p.y + p.dy * age) * height;
  const distance = Math.hypot(p.dx * width, p.dy * height);
  const ax = p.dx * width / distance, ay = p.dy * height / distance;
  const length = distance * (.45 + age * .44);
  const radius = Math.min(width, height) * p.thickness * (.65 + age * .76);
  const opacity = p.opacity * smooth(clamp(age * 5)) * smooth(clamp((1 - age) * 2.2));
  const drift = age * 76;

  // Work only inside the bounding box of the moving plume.
  const rx = Math.abs(ax) * length + Math.abs(ay) * radius * 1.7;
  const ry = Math.abs(ay) * length + Math.abs(ax) * radius * 1.7;
  const left = Math.max(0, Math.floor(cx - rx)), right = Math.min(width, cx + rx);
  const top = Math.max(0, Math.floor(cy - ry)), bottom = Math.min(height, cy + ry);
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const along = ((x - cx) * ax + (y - cy) * ay) / length;
      const across = ((y - cy) * ax - (x - cx) * ay) / radius;
      if (Math.abs(along) >= 1 || Math.abs(across) >= 1.7) continue;

      // Bend the trailing strand with the current, then curl the fine
      // filaments back through it. Both fields travel with the smoke.
      const u = along * 94 + seed, v = across * 34;
      const a = noise(u * .68 + drift * .38, v + seed);
      const b = noise(v - drift * .55, u + a * 16);
      const roll = noise(u + b * 22 - drift * .47, v * 1.4 + a * 27);
      const bend = across + a * .65 + roll * .3;
      const envelope = 1 - along * along - bend * bend - Math.max(0, Math.abs(across) - 1.2) * 2;
      if (envelope <= 0) continue;
      const curl = noise(u * 1.6 + roll * 19, v * 2 + b * 16 + drift);
      const thread = clamp(1 - Math.abs(roll + curl * .32) * 3.6);
      const density = clamp(.58 + .48 * roll + .26 * b + .45 * thread);
      // Thin the smoke as it moves across the reading area.
      const margin = Math.min(x / width, 1 - x / width, y / height, 1 - y / height);
      const alpha = opacity * smooth(envelope) * density * (1 - .46 * smooth(clamp(margin * 5)));
      const i = (y * width + x) * 4;
      const previous = data[i + 3] / 255;
      if (alpha < .002) continue;

      // Midnight blue shadows with a cool highlight along the curling edges.
      const light = clamp(.08 + .29 * curl + thread * .78 + .4 * (1 - envelope));
      const mix = alpha / (previous + alpha);
      data[i] += (7 + light * 164 - data[i]) * mix;
      data[i + 1] += (6 + light * 160 - data[i + 1]) * mix;
      data[i + 2] += (21 + light * 197 - data[i + 2]) * mix;
      data[i + 3] = 255 * Math.max(previous, alpha);
    }
  }
}

function startSmoke(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const noise = makeField();
  let frame = 0, last = 0;
  let image: ImageData;
  // Offset the three main trails so they never all disappear together.
  const plumes = [.25, .92, .58, .08].map((age, source) => plume(source, age));

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const pixels = Math.min(width, height) < 760 ? 44000 : 80000;
    const scale = Math.min(1, Math.sqrt(pixels / (width * height)));
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
    if (image?.width === w && image.height === h) return;
    canvas.width = w;
    canvas.height = h;
    image = new ImageData(canvas.width, canvas.height);
  }

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (!image || now - last < 40) return;
    const seconds = Math.min(now - last, 80) / 1000;
    last = now;
    image.data.fill(0);
    for (const [source, p] of plumes.entries()) {
      p.age += seconds / (source === 3 ? 10 : 15);
      if (p.age >= 1) plumes[source] = plume(source, p.age - 1);
      else paintPlume(image, noise, p);
    }
    context.putImageData(image, 0, 0);
  };

  canvas.dataset.active = "";
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function sync() {
    cancelAnimationFrame(frame);
    if (!document.hidden && !document.querySelector("dialog[open]")) {
      last = 0;
      frame = requestAnimationFrame(draw);
    }
  }
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll("dialog").forEach(dialog => dialogs.observe(dialog, { attributes: true, attributeFilter: ["open"] }));
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    dialogs.disconnect();
    document.removeEventListener("visibilitychange", sync);
    delete canvas.dataset.active;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };
}

export default function HalloweenSmoke() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    if (enabled) return startSmoke(canvas.current!);
  }, [enabled]);
  return <canvas ref={canvas} className="halloween-smoke" aria-hidden="true" />;
}
