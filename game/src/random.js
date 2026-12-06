// A tiny seeded generator (mulberry32) so the painted scene's scattered
// details — stars, gulls, rocks, grass tufts — are identical on every load
// with the same seed, while a fresh visit still feels hand-placed.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick `count` scattered points inside a rectangle, from one seeded stream. */
export function scatter(random, x, y, width, height, count) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({ x: x + random() * width, y: y + random() * height, r: random() });
  }
  return points;
}
