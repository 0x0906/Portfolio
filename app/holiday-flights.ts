const routes = {
  bat: { period: 13, duration: 6.4, wave: 7, cycles: 2.6, bank: 24 },
  ghost: { period: 24, duration: 13.5, wave: 5, cycles: 1.7, bank: 9 },
  witch: { period: 32, duration: 9, wave: 6, cycles: 1.2, bank: 14 },
  sleigh: { period: 19, duration: 10, wave: 5, cycles: 1.15, bank: 11 },
};
type Flyer = keyof typeof routes;

// Sample a new path once per crossing. Viewport units keep the route responsive
// while the browser interpolates the transforms, including during a scroll.
function crossing(kind: Flyer, direction: number, start: number, end: number) {
  const route = routes[kind];
  const overCat = (kind === "witch" || kind === "sleigh") && start < 13;
  const phase = overCat ? Math.PI / 2 : Math.random() * Math.PI * 2;
  const cycles = overCat ? 1 : route.cycles * (.82 + .36 * Math.random());
  const wave = overCat ? 3.5 : route.wave;
  const frames: Keyframe[] = [];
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
    const tilt = direction * route.bank * Math.tanh(slope / 85);
    const scale = .78 + .22 * Math.sin(t * Math.PI);
    // The long sleigh needs to clear the edge even on narrow phones.
    const left = kind === "sleigh"
      ? `calc(${x * 100}vw - ${(1 - x) * 100}%)`
      : `calc(${x * 116 - 8}vw - 50%)`;
    frames.push({
      transform: `translate(${left}, calc(${y}dvh - 50%)) rotate(${tilt}deg) scale(${direction * scale}, ${scale})`,
      opacity: Math.min(1, t * 9, (1 - t) * 9) * (kind === "ghost" ? .8 : 1),
    });
  }
  return frames;
}

// The gift has the same bounds as the sleigh. Freeze its release frame, then
// offset the parcel to Santa's sack before applying the throw in screen space.
function giftDrop(release: Keyframe, direction: number) {
  const spin = (Math.random() - .5) * 240;
  const drift = direction * (2 + Math.random() * 4);
  const fall = 21 + Math.random() * 8;
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const x = drift * t;
    const y = (fall + 13) * t * t - 13 * t;
    return {
      transform: `translate(${x}vw, ${y}dvh) ${release.transform} translate(-33%, -14%) rotate(${spin * t}deg)`,
      opacity: Math.min(1, t * 12, (1 - t) * 1.55),
    };
  });
}

export function startFlights(sky: HTMLElement) {
  const flights = new Map<HTMLElement, Animation>();
  let paused = document.hidden || !!document.querySelector("dialog[open]");

  function fly(el: HTMLElement, kind: Flyer, direction: number, delay: number, start: number, end: number) {
    const { period, duration } = routes[kind];
    const seconds = duration * (.86 + Math.random() * .24) * (innerWidth < 600 ? .8 : 1);
    const path = crossing(kind, direction, start, end);
    const animation = el.animate(path, {
      duration: seconds * 1000, delay: delay * 1000, endDelay: (period - seconds) * 1000,
    });
    flights.set(el, animation);
    if (paused) animation.pause();
    if (kind === "sleigh") {
      const gifts = sky.querySelectorAll<HTMLElement>(".sleigh-gift");
      gifts.forEach((gift, i) => {
        const index = Math.round((.31 + i * .16 + Math.random() * .035) * (path.length - 1));
        const release = seconds * index / (path.length - 1);
        const drop = gift.animate(giftDrop(path[index], direction), {
          delay: (delay + release) * 1000,
          duration: 1700 + Math.random() * 500,
        });
        flights.set(gift, drop);
        if (paused) drop.pause();
      });
    }
    animation.onfinish = () => {
      if (flights.get(el) !== animation) return;
      // Leave enough space for the last parcel to fade before the bottom edge.
      const height = () => 13 + Math.random() * (kind === "sleigh" ? 48 : 74);
      fly(el, kind, -direction, 0, height(), height());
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
