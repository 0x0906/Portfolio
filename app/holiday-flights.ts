const routes = {
  bat: { period: 13, duration: 6.4, wave: 7, cycles: 2.6, bank: 24 },
  ghost: { period: 24, duration: 13.5, wave: 5, cycles: 1.7, bank: 9 },
  witch: { period: 32, duration: 9, wave: 6, cycles: 1.2, bank: 14 },
  sleigh: { period: 19, duration: 10, wave: 5, cycles: 1.15, bank: 11 },
  plane: { period: 24, duration: 12, wave: 3, cycles: 1.1, bank: 10 },
};
type Flyer = keyof typeof routes;

// A wave travels from the fixed bridle at the right to the free, notched end.
function bannerWave() {
  return Array.from({ length: 25 }, (_, step) => {
    const top = [], bottom = [];
    const lift = (x: number) => 9 * (1 - x) * Math.sin(2 * Math.PI * (step / 24 + x));
    for (let i = 0; i <= 12; i++) {
      const x = i / 12;
      top.push(`${100 * x}% ${10 + lift(x)}%`);
      bottom.unshift(`${100 * x}% ${90 + lift(x)}%`);
    }
    return { clipPath: `polygon(${top}, ${bottom}, 5% ${50 + lift(.05)}%)` };
  });
}

// Keep altitude fixed in pixels for this pass. Mobile browser bars can resize
// the visible viewport in a single frame during a fast scroll.
function crossing(kind: Flyer, direction: number, start: number, end: number, width: number, height: number) {
  const route = routes[kind];
  const overCat = (kind === "witch" || kind === "sleigh" || kind === "plane") && start < 13;
  const phase = overCat ? Math.PI / 2 : Math.random() * Math.PI * 2;
  const cycles = overCat ? 1 : route.cycles * (.82 + .36 * Math.random());
  const wave = overCat ? (kind === "plane" ? 2 : 3.5) : route.wave;
  const frames: Keyframe[] = [];
  const tow: Keyframe[] = [];
  const travel = innerWidth + width;
  const lag = Math.round(80 * width * .55 / travel);
  const angles: number[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    const turn = phase + t * cycles * Math.PI * 2;
    const glide = (1 - Math.cos(t * Math.PI)) / 2;
    const progress = t + .026 * Math.sin(turn) * Math.sin(t * Math.PI);
    const x = direction > 0 ? progress : 1 - progress;
    const dip = kind === "bat" ? 2.2 * Math.sin(2.3 * turn) : 0;
    const y = start + (end - start) * glide + wave * Math.sin(turn) + dip;
    const slope = (end - start) * Math.PI * .5 * Math.sin(t * Math.PI)
      + wave * Math.cos(turn) * cycles * Math.PI * 2
      + (kind === "bat" ? 2.2 * Math.cos(2.3 * turn) * 2.3 * cycles * Math.PI * 2 : 0);
    let tilt = direction * route.bank * Math.tanh(slope / 85);
    if (kind === "plane") {
      // Follow the flight path a banner length behind the plane. The parent's
      // bank and horizontal reflection are already applied to the tow.
      const climb = slope * height / 100;
      const angle = Math.atan2(climb, travel) * 180 / Math.PI;
      const pitch = route.bank * Math.tanh(angle / route.bank);
      angles.push(pitch);
      tilt = direction * pitch;
      const trailingPitch = angles[Math.max(0, i - lag)];
      tow.push({ transform: `rotate(${trailingPitch - pitch - 1.5}deg)` });
    }
    const depth = kind === "plane" ? .08 : .22;
    const scale = 1 - depth + depth * Math.sin(t * Math.PI);
    // Start long vehicles completely outside the viewport, including the tow.
    const left = kind === "sleigh" || kind === "plane"
      ? `calc(${x * 100}vw - ${(1 - x) * 100}%)`
      : `calc(${x * 116 - 8}vw - 50%)`;
    // Keep riders in view if the phone rotates to landscape mid-flight.
    const altitude = y * height / 100;
    const center = `min(${kind === "plane" ? Math.max(30, altitude) : altitude}px, 100svh - 30px)`;
    frames.push({
      transform: `translate3d(${left}, calc(${center} - 50%), 0) rotate(${tilt}deg) scale(${direction * scale}, ${scale})`,
      opacity: Math.min(1, t * 9, (1 - t) * 9) * (kind === "ghost" ? .8 : 1),
    });
  }
  return { frames, tow };
}

// Pick a clear band once per pass, without measuring the page during flight.
function planeAltitude(plane: HTMLElement, height: number) {
  const obstacles = document.querySelectorAll(
    ".cat, .pet-arrow, .say-hi, .status, #name, .intro, .hero-tools, .site-stats, " +
    "main h2, .tv, .project-copy, .bio, .skills, .record, .certificates, " +
    ".quote-inner, footer .wrap, .footer-mouse"
  );
  const boxes = Array.from(obstacles, node => node.getBoundingClientRect())
    .filter(box => box.bottom > 0 && box.top < height);
  const clearance = plane.offsetHeight / 2 + height * .04;
  let best = 10;
  let lowest = Infinity;
  for (let altitude = 10; altitude <= 90; altitude += 5) {
    const y = height * altitude / 100;
    let cost = Math.random() * innerWidth * 2;
    for (const box of boxes) {
      const overlap = Math.min(box.bottom, y + clearance) - Math.max(box.top, y - clearance);
      if (overlap > 0) cost += overlap * box.width;
    }
    if (cost < lowest) {
      best = altitude;
      lowest = cost;
    }
  }
  return best;
}

// The gift has the same bounds as the sleigh. Freeze its release frame, then
// offset the parcel to Santa's sack before applying the throw in screen space.
function giftDrop(release: Keyframe, direction: number, height: number) {
  const spin = (Math.random() - .5) * 240;
  const drift = direction * (2 + Math.random() * 4);
  const fall = 21 + Math.random() * 8;
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const x = drift * t;
    const y = (fall + 13) * t * t - 13 * t;
    return {
      transform: `translate3d(${x}vw, ${y * height / 100}px, 0) ${release.transform} translate(-33%, -14%) rotate(${spin * t}deg)`,
      opacity: Math.min(1, t * 12, (1 - t) * 1.55),
    };
  });
}

export function startFlights(sky: HTMLElement) {
  const flights = new Map<HTMLElement, Animation>();
  const initialHeight = sky.clientHeight;
  let paused = document.hidden || !!document.querySelector("dialog[open]");

  function fly(el: HTMLElement, kind: Flyer, direction: number, delay: number, start: number, end: number, skyHeight = initialHeight) {
    const { period, duration } = routes[kind];
    const seconds = duration * (.86 + Math.random() * .24) * (innerWidth < 600 ? .8 : 1);
    const { frames: path, tow } = crossing(kind, direction, start, end, kind === "plane" ? el.offsetWidth : 0, skyHeight);
    if (kind === "plane") el.classList.toggle("return-flight", direction < 0);
    function animate(target: HTMLElement, frames: Keyframe[], iterations = 1) {
      const animation = target.animate(frames, {
        duration: seconds * 1000 / iterations, iterations,
        delay: delay * 1000, endDelay: (period - seconds) * 1000,
        // Keep the sleigh outside the viewport between passes so its moving parts can rest.
        fill: kind === "sleigh" ? "forwards" : "none",
      });
      flights.set(target, animation);
      if (paused) animation.pause();
      return animation;
    }
    const animation = animate(el, path);
    if (kind === "plane") {
      animate(el.querySelector<HTMLElement>(".plane-tow")!, tow);
      animate(el.querySelector<HTMLElement>(".plane-banner")!, bannerWave(), Math.round(seconds / 1.4));
    }
    if (kind === "sleigh") {
      const gifts = sky.querySelectorAll<HTMLElement>(".sleigh-gift");
      gifts.forEach((gift, i) => {
        const index = Math.round((.31 + i * .16 + Math.random() * .035) * (path.length - 1));
        const release = seconds * index / (path.length - 1);
        const drop = gift.animate(giftDrop(path[index], direction, skyHeight), {
          delay: (delay + release) * 1000,
          duration: 1700 + Math.random() * 500,
        });
        flights.set(gift, drop);
        if (paused) drop.pause();
      });
    }
    animation.onfinish = () => {
      if (flights.get(el) !== animation) return;
      // Adopt a resized screen only between passes, while the rider is out of view.
      const nextHeight = sky.clientHeight;
      if (kind === "sleigh") animation.cancel();
      if (kind === "plane") {
        // Keep the banner close to level, even when crossing a tall phone.
        const altitude = planeAltitude(el, nextHeight);
        fly(el, kind, -direction, 0, altitude, altitude + Math.random() * 4 - 2, nextHeight);
        return;
      }
      // Leave enough space for the last parcel to fade before the bottom edge.
      const height = () => 13 + Math.random() * (kind === "sleigh" ? 48 : 74);
      fly(el, kind, -direction, 0, height(), height(), nextHeight);
    };
  }

  // Spread the first arrivals out, then alternate the direction of each pass.
  sky.querySelectorAll<HTMLElement>(".bat").forEach((el, i) => {
    fly(el, "bat", i % 2 ? -1 : 1, i * 3.25 - 4, [15, 77, 39, 65][i], [37, 59, 83, 17][i]);
  });
  sky.querySelectorAll<HTMLElement>(".ghost").forEach((el, i) => {
    fly(el, "ghost", i ? -1 : 1, i * 12 - 2, i ? 30 : 69, i ? 76 : 44);
  });
  sky.querySelectorAll<HTMLElement>(".flying-witch").forEach((el, i) => {
    fly(el, "witch", i ? -1 : 1, i * 16 - .8, i ? 74 : 10, i ? 23 : 9);
  });

  const sleigh = sky.querySelector<HTMLElement>(".flying-sleigh");
  if (sleigh) fly(sleigh, "sleigh", 1, -.8, 12, 12);

  const plane = sky.querySelector<HTMLElement>(".flying-plane");
  if (plane) {
    const height = innerWidth > initialHeight && initialHeight > 560 ? 8 : 10;
    fly(plane, "plane", 1, -.9, height, height);
  }

  function sync() {
    paused = document.hidden || !!document.querySelector("dialog[open]");
    for (const animation of flights.values()) {
      if (animation.playState === "finished") continue;
      if (paused) animation.pause();
      else animation.play();
    }
  }
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll("dialog").forEach(dialog => dialogs.observe(dialog, { attributes: true, attributeFilter: ["open"] }));
  document.addEventListener("visibilitychange", sync);
  return () => {
    dialogs.disconnect();
    document.removeEventListener("visibilitychange", sync);
    for (const animation of flights.values()) animation.cancel();
    flights.clear();
  };
}
