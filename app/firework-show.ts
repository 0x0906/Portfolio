const random = (min: number, max: number) => min + Math.random() * (max - min);

// Reuse the glow texture instead of calculating a blur for every spark each frame.
const lightCache = new Map<number, ReturnType<typeof createLight>>();

function createLight(hue: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 40;
  const ctx = sprite.getContext("2d")!;
  const glow = ctx.createRadialGradient(20, 20, 0, 20, 20, 20);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(.14, `hsl(${hue} 100% 83%)`);
  glow.addColorStop(.25, `hsl(${hue} 100% 51%)`);
  glow.addColorStop(.46, `hsl(${hue} 100% 48% / .42)`);
  glow.addColorStop(1, `hsl(${hue} 100% 50% / 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 40, 40);
  return { sprite, color: `hsl(${hue} 96% 46%)` };
}

function light(hue: number) {
  const key = Math.round(hue / 15) * 15 % 360;
  let texture = lightCache.get(key);
  if (!texture) {
    texture = createLight(key);
    lightCache.set(key, texture);
  }
  return texture;
}

function smokeTexture() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  const cloud = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  cloud.addColorStop(0, "#d6d5e1aa");
  cloud.addColorStop(.24, "#b8bccd77");
  cloud.addColorStop(.58, "#979eb755");
  cloud.addColorStop(1, "#858ca900");
  ctx.fillStyle = cloud;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

function shell(x: number, y: number, radius: number, style: number, hue: number, quality: number, rise: number) {
  const primary = light(hue);
  const accent = light(hue + random(70, 220));
  const willow = style === 1;
  const ring = style === 2;
  const count = Math.round(Math.min(88, 30 + radius * .34) * quality);
  const tilt = random(.5, .95);
  const sparks = Array.from({ length: count }, (_, i) => {
    const angle = (i + random(-.12, .12)) * 2 * Math.PI / count;
    const inner = i % 4 === 0;
    const depth = random(-.55, .55);
    const sphereProjection = Math.sqrt(1 - depth * depth);
    const speed = radius * (inner ? random(.2, .48) :
      ring ? random(.94, 1.02) : sphereProjection * random(1.02, 1.2));
    return {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * (ring ? tilt : 1),
      tint: inner || (willow && i % 3 === 0) ? accent : primary,
      life: random(.95, 1.64) * (willow ? 1.5 : 1),
      size: random(5, 12),
      phase: random(0, 6.28),
      drag: willow ? random(.3, .46) : random(.62, .9),
    };
  });
  const flight = Math.sqrt(2 * rise / 1550);
  return {
    x, y, radius, sparks, primary, willow,
    age: -flight, flight, rise, drift: random(-.22, .22) * radius,
    gravity: Math.min(106, radius * 1.6),
  };
}

export function startFireworks(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const smoke = smokeTexture();
  const root = document.documentElement;
  let width = 0, height = 0, frame = 0, previous = 0, delay = 0, sequence = 0;
  let hue = random(0, 360);
  let shells: ReturnType<typeof shell>[] = [];

  function reset() {
    shells = [];
    delay = sequence = 0;
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    // A mobile toolbar changes the available height while scrolling.
    if (w !== width) reset();
    width = w;
    height = h;
    // Cap the cost of the soft background glow on large and high-DPI screens.
    const ratio = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(1100000 / (width * height)));
    const pixelsX = Math.round(width * ratio), pixelsY = Math.round(height * ratio);
    if (canvas.width !== pixelsX) canvas.width = pixelsX;
    if (canvas.height !== pixelsY) canvas.height = pixelsY;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function launch() {
    const max = Math.min(width * .17, height * .17, 165);
    const quality = width <= 600 ? .78 : width <= 1024 ? .88 : 1;
    const scale = sequence < 3
      ? [random(.4, .46), random(.36, .43), random(.4, .46)][sequence]
      : sequence % 4 === 3 ? random(.7, .82) : random(.54, .68);
    const radius = max * scale;
    const opening = [.2, .72, .38, .86, .55, .27, .64, .46, .12, .8, .32, .7, .5];
    const spread = sequence < opening.length
      ? opening[sequence] + random(-.045, .045)
      : (sequence * .61803398875 + random(0, .14)) % 1;
    const x = Math.max(radius + 12, Math.min(width - radius - 12, width * spread));
    const top = radius + 12;
    const bottom = Math.max(top + 1, height - radius - 12);
    const upperBottom = Math.max(top + 1, Math.min(bottom, height * .48));
    const y = Math.random() < .72
      ? random(top, upperBottom)
      : random(upperBottom, bottom);
    hue = (hue + random(80, 250)) % 360;
    shells.push(shell(x, y, radius, sequence % 3, hue, quality, height + 10 - y));
    delay = sequence < 3 ? random(.22, .32) :
      sequence % 4 === 0 ? random(.32, .42) : random(.52, .74);
    sequence++;
  }

  function draw(now: number) {
    const dt = Math.min(.06, (now - previous) / 1000);
    previous = now;
    delay -= dt;
    if (delay <= 0) launch();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    while (shells.length && shells[0].age >= 2.5) shells.shift();
    for (const b of shells) {
      b.age += dt;
      const t = b.age;
      if (t < 0) {
        // Sample the same upward arc for the rocket, its trail and its smoke.
        for (let i = 1; i <= 6; i++) {
          const u = -t + i * .045;
          if (u > b.flight) break;
          const size = 18 + i * 5;
          ctx.globalAlpha = .105 - i * .014;
          ctx.drawImage(smoke, b.x - b.drift * u - size / 2,
            b.y + b.rise * (u / b.flight) ** 2 - size / 2, size, size);
        }
        for (let i = 0; i < 16; i++) {
          const u = -t + i * .004;
          if (u > b.flight) break;
          const size = i === 0 ? 17 : 8 - i * .32;
          ctx.globalAlpha = 1 - i / 16;
          ctx.drawImage(b.primary.sprite, b.x - b.drift * u - size / 2,
            b.y + b.rise * (u / b.flight) ** 2 - size / 2, size, size);
        }
        continue;
      }
      if (t > 0 && t < 1.5) {
        const fade = Math.min(1, (1.5 - t) / .8);
        for (let i = 0; i < 5; i++) {
          const size = b.radius * (.24 + i * .055 + t * .08);
          const x = b.x + Math.sin(i * 2.7 + t * 1.8) * b.radius * .2;
          const y = b.y - t * (7 + i * 2) + Math.cos(i * 4.1) * b.radius * .12;
          ctx.globalAlpha = fade * (.095 - i * .009);
          ctx.drawImage(smoke, x - size / 2, y - size / 2, size, size);
        }
      }
      if (t < .045) {
        const size = Math.min(24, b.radius * .12) * (1 + t * 8);
        ctx.globalAlpha = 1 - t / .045;
        ctx.drawImage(b.primary.sprite, b.x - size / 2, b.y - size / 2, size, size);
      }
      ctx.globalCompositeOperation = "lighter";
      const trailTime = b.willow ? .34 : .2;
      const tail = Math.max(0, t - trailTime);
      // Short trails need fewer samples than the long, curved willow trails.
      const segments = b.willow ? 3 : 2;
      for (const star of b.sparks) {
        if (t >= star.life) continue;
        const fade = Math.min(1, (star.life - t) * 2);
        const terminal = b.gravity / star.drag;
        ctx.strokeStyle = star.tint.color;
        // Integrate gravity and linear drag together. Share samples with the embers.
        let x = 0, y = 0;
        for (let i = 0; i <= segments; i++) {
          const fraction = i / segments;
          const age = tail + (t - tail) * fraction;
          const reach = (1 - Math.exp(-star.drag * age)) / star.drag;
          const nextX = b.x + star.vx * reach + b.drift * age;
          const nextY = b.y + star.vy * reach + terminal * (age - reach);
          if (i > 0) {
            ctx.globalAlpha = fade * (.12 + .28 * fraction);
            ctx.lineWidth = star.size * (.055 + .09 * fraction);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(nextX, nextY);
            ctx.stroke();
          }
          x = nextX;
          y = nextY;
          if (star.size > 8 && i < segments) {
            const dot = star.size * (.34 + .48 * fraction);
            ctx.globalAlpha = fade * (.17 + .55 * fraction);
            ctx.drawImage(star.tint.sprite, x - dot / 2, y - dot / 2, dot, dot);
          }
        }
        const size = star.size * (.85 + .25 * Math.sin(t * 19 + star.phase));
        ctx.globalAlpha = fade;
        ctx.drawImage(star.tint.sprite, x - size / 2, y - size / 2, size, size);
      }
      ctx.globalCompositeOperation = "source-over";
    }
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (root.dataset.holiday !== "new-year" || root.dataset.motion !== "on") {
      ctx.clearRect(0, 0, width, height);
      reset();
      return;
    }
    if (document.hidden || document.querySelector("dialog[open]")) return;
    if (!width) resize();
    previous = performance.now();
    frame = requestAnimationFrame(draw);
  }
  const observer = new MutationObserver(sync);
  observer.observe(root, { attributes: true, attributeFilter: ["data-holiday", "data-motion"] });
  document.querySelectorAll("dialog").forEach(dialog =>
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] }));
  const bounds = new ResizeObserver(resize);
  bounds.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", sync);
    observer.disconnect();
    bounds.disconnect();
  };
}
