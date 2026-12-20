// Each speed has a complete set of staggered starts, even on small screens.
// A stride coprime to the count spreads consecutive arrivals across the page.
export function fallGroup(count: number, seconds: number, stride: number, offset = .5) {
  return Array.from({ length: count }, (_, i) => {
    const slot = (i * stride) % count;
    const jitter = ((i * 7) % 11 - 5) * .025;
    return {
      "--fall": seconds + "s",
      "--phase": -(slot + offset + jitter) * seconds / count + "s",
    };
  });
}
