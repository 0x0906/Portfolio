type Flyer = "bat" | "ghost" | "witch";

const routes = {
  bat: { period: 13, duration: 6.4, wave: 7, cycles: 2.6, bank: 24 },
  ghost: { period: 24, duration: 13.5, wave: 5, cycles: 1.7, bank: 9 },
  witch: { period: 32, duration: 9, wave: 6, cycles: 1.2, bank: 14 },
};

// Sample a new path once per crossing. Viewport units keep the route responsive
// while the browser interpolates the transforms, including during a scroll.
function crossing(kind: Flyer, direction: number, start: number, end: number) {
  const route = routes[kind];
  const overCat = kind === "witch" && start < 13;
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
    frames.push({
      transform: `translate(calc(${x * 116 - 8}vw - 50%), calc(${y}dvh - 50%)) rotate(${tilt}deg) scale(${direction * scale}, ${scale})`,
      opacity: Math.min(1, t * 9, (1 - t) * 9) * (kind === "ghost" ? .8 : 1),
    });
  }
  return frames;
}

export function startFlights(sky: HTMLElement) {
  const flights = new Map<HTMLElement, Animation>();
  let paused = document.hidden || !!document.querySelector("dialog[open]");

  function fly(el: HTMLElement, kind: Flyer, direction: number, delay: number, start: number, end: number) {
    const { period, duration } = routes[kind];
    const seconds = duration * (.86 + Math.random() * .24) * (innerWidth < 600 ? .8 : 1);
    const animation = el.animate(crossing(kind, direction, start, end), {
      duration: seconds * 1000, delay: delay * 1000, endDelay: (period - seconds) * 1000,
    });
    flights.set(el, animation);
    if (paused) animation.pause();
    animation.onfinish = () => {
      if (flights.get(el) !== animation) return;
      const height = () => 13 + Math.random() * 74;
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

  function sync() {
    paused = document.hidden || !!document.querySelector("dialog[open]");
    for (const animation of flights.values()) {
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
