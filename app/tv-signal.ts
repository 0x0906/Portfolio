// Pick a different strip of grain for each scanline. The samples are shared
// between channels so tuning never needs to allocate a fresh noise field.
function createGrain() {
  const samples = new Uint32Array(32768);
  for (let i = 0; i < samples.length; i++) {
    const value = Math.min(255, Math.max(0, Math.round(Math.random() * 355 - 50)));
    samples[i] = 0xff000000 | value * 0x010101;
  }
  for (let i = 0; i < 2048; i += 3) samples[i + 1] = samples[i + 2] = samples[i];
  return samples;
}

let grain: Uint32Array | undefined;

// Keep the original preview sharp underneath the moving signal.
export function animateSignal(canvas: HTMLCanvasElement) {
  const surface = canvas.getContext("2d");
  if (!surface) {
    canvas.classList.add("no-canvas");
    return;
  }
  const context = surface;
  const samples = grain ??= createGrain();

  const snapshots = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
  let image: HTMLImageElement | null = null;
  let snow: ImageData;
  let pixels: Uint32Array;
  let band: CanvasGradient;
  let width = 0;
  let height = 0;

  function resize([entry]: ResizeObserverEntry[]) {
    // Cap the signal resolution independently of the display's pixel density.
    const nextWidth = Math.max(240, Math.min(512, Math.round(entry.contentRect.width / 8) * 8));
    if (nextWidth === width) return;
    width = nextWidth;
    height = width * 5 / 8;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    snow = context.createImageData(width, height);
    pixels = new Uint32Array(snow.data.buffer);
    band = context.createLinearGradient(0, -height * .08, 0, height * .08);
    band.addColorStop(0, "transparent");
    band.addColorStop(.49, "#000a");
    band.addColorStop(.5, "#fff6");
    band.addColorStop(1, "transparent");
    last = -Infinity;
  }

  function pictureFor(source: HTMLImageElement) {
    const cached = snapshots.get(source);
    if (cached?.width === width) return cached;
    const picture = document.createElement("canvas");
    picture.width = width;
    picture.height = height;
    const snapshot = picture.getContext("2d");
    if (!snapshot) return;
    snapshot.drawImage(source, 0, 0, width, height);
    snapshots.set(source, picture);
    return picture;
  }

  function paintSnow(roll: number, loss: number) {
    for (let y = 0; y < height; y++) {
      const offset = Math.floor(Math.random() * (samples.length - width));
      pixels.set(samples.subarray(offset, offset + width), y * width);
    }
    context.putImageData(snow, 0, 0);
    if (roll > 0) {
      context.translate(0, roll * height);
      context.globalAlpha = loss;
      context.fillStyle = band;
      context.fillRect(0, -height * .08, width, height * .16);
      context.resetTransform();
      context.globalAlpha = 1;
    }
  }

  function tunePicture(picture: HTMLCanvasElement, roll: number, loss: number) {
    // As vertical sync locks, the top of the new frame rolls back into place.
    const offset = Math.round(roll * height);
    const strength = 1 - loss ** 1.6;
    if (!offset) {
      context.globalAlpha = strength;
      context.drawImage(picture, 0, 0);
      context.globalAlpha = 1;
      return;
    }
    for (let y = 0; y < height;) {
      const source = (y - offset + height) % height;
      const rows = Math.min(3 + Math.floor(Math.random() * 6), height - source, height - y);
      const edge = Math.max(0, 1 - Math.abs(y - offset) / (height * .1));
      const jitter = (Math.random() - .5) * .028 + edge * .13;
      const shift = Math.round(width * jitter * loss);
      context.globalAlpha = strength * (1 - edge * loss);
      context.drawImage(picture, 0, source, width, rows, shift, y, width, rows);
      y += rows;
    }
    context.globalAlpha = 1;
  }

  let start = -Infinity;
  let last = -Infinity;
  let frame = 0;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const elapsed = now - start;
    const changing = elapsed < 500;
    if (!width || now - last < (changing ? 28 : 60)) return;
    last = now;
    const loss = changing ? Math.min(1, (500 - elapsed) / 440) : 0;
    const roll = .86 * Math.max(0, 2 * loss - 1) ** 2;
    paintSnow(roll, loss);
    if (changing && loss < 1 && image?.complete && image.naturalWidth) {
      const picture = pictureFor(image);
      if (picture) tunePicture(picture, roll, loss);
    }
    // Only expose the full-resolution image after the moving frame lines up.
    if (changing) canvas.style.opacity = String(.08 + .92 * Math.min(1, 2 * loss));
    else if (canvas.style.opacity) {
      canvas.style.removeProperty("opacity");
      canvas.removeAttribute("data-tuning");
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  frame = requestAnimationFrame(draw);
  return {
    tune(source: HTMLImageElement | null) {
      image = source;
      start = performance.now();
      last = -Infinity;
      canvas.setAttribute("data-tuning", "");
      canvas.style.opacity = "1";
    },
    stop() {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
