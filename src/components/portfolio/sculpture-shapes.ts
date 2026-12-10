/* Point clouds for the hero sculpture: a light bulb, a brain and a laptop.
   Each shape returns n points as x, y, z, heat (0 = body, 1 = white-hot). */

type Point = [number, number, number, number];
const TAU = Math.PI * 2;

function random(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/* Fill a budget by drawing from weighted generators. */
function compose(n: number, seed: number, parts: [weight: number, make: (r: () => number) => Point][]): Float32Array<ArrayBuffer> {
  const r = random(seed), out = new Float32Array(n * 4);
  const total = parts.reduce((sum, [w]) => sum + w, 0);
  for (let i = 0; i < n; i++) {
    let pick = r() * total, k = 0;
    while (k < parts.length - 1 && pick > parts[k][0]) pick -= parts[k++][0];
    out.set(parts[k][1](r), i * 4);
  }
  return out;
}

/* ── Idea: a filament bulb ─────────────────────────────────────────────── */
function bulbProfile(t: number): [radius: number, y: number] {
  // Globe for the first 72% of the outline, then a neck easing into the base.
  if (t < .72) { const a = (t / .72) * 2.36; return [.66 * Math.sin(a), .26 + .66 * Math.cos(a)]; }
  const u = (t - .72) / .28, e = u * u * (3 - 2 * u);
  return [.464 + (.25 - .464) * e, -.21 - .33 * u];
}
export function bulb(n: number) {
  const points = compose(n, 11, bulbParts);
  for (let i = 0; i < points.length; i += 4) { points[i] *= .84; points[i + 1] = points[i + 1] * .84 + .03; points[i + 2] *= .84; }
  return points;
}
const bulbParts: [number, (r: () => number) => Point][] = [
  // Glass, half of it drawn as fine meridians.
  [52, (r) => {
    const [radius, y] = bulbProfile(Math.sqrt(r()) * .999);
    const a = r() < .62 ? (Math.floor(r() * 30) / 30) * TAU + (r() - .5) * .012 : r() * TAU;
    return [Math.cos(a) * radius, y, Math.sin(a) * radius, 0];
  }],
  // Screw base.
  [17, (r) => {
    const t = r(), a = t * TAU * 5 + (r() - .5) * .25, radius = .25 + .022 * Math.cos(r() * TAU);
    return [Math.cos(a) * radius, -.56 - .3 * t + (r() - .5) * .022, Math.sin(a) * radius, .12];
  }],
  [4, (r) => { const t = r(), a = r() * TAU, radius = .2 * (1 - t * .75); return [Math.cos(a) * radius, -.88 - .09 * t, Math.sin(a) * radius, .1]; }],
  // Filament coil and its supports.
  [5, (r) => {
    const t = r() * 2 - 1, a = t * TAU * 6;
    return [t * .26, .3 + .07 * Math.cos(t * Math.PI * .5) + Math.cos(a) * .058, Math.sin(a) * .058, .75];
  }],
  [5, (r) => { const s = r() < .5 ? -1 : 1, t = r(); return [s * (.07 + .17 * t * t), -.54 + .85 * t, 0, .35]; }],
  // Rays.
  [5, (r) => {
    const a = (Math.floor(r() * 11) / 11) * Math.PI * 1.24 - Math.PI * .12, d = .88 + r() * .17;
    return [Math.cos(a) * d, .26 + Math.sin(a) * d, (r() - .5) * .03, .4];
  }],
];

/* ── Model: a brain, gyri carved by rejection ──────────────────────────── */
function cortex(r: () => number): Point {
  for (;;) {
    const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u);
    const dx = q * Math.cos(a), dy = u, dz = q * Math.sin(a);
    const side = dx < 0 ? -1 : 1;
    // One warped wave gives long winding folds; its crests carry the points.
    const fold = Math.sin(13 * dz + 3.6 * Math.sin(5.4 * dy + 1.3 * side) + 8 * dy * Math.cos(2.4 * dz + side) + 1.6 * Math.sin(5 * dx));
    const ridge = Math.abs(fold);
    if (r() > .04 + .96 * ridge ** 4.2) continue;
    const bump = .93 + .09 * ridge;
    const x = dx * .66 * bump;
    let y = dy * .64 * bump;
    let z = dz * .9 * bump;
    if (y < -.16) y = -.16 + (y + .16) * .58;                       // flat underside
    if (dz > .2 && dy < 0) z -= .1 * dz;                            // temporal tuck
    y -= .13 * Math.exp(-((x / .07) ** 2)) * Math.max(0, dy);        // great fissure
    return [x + side * .03, y + .1, z, ridge > .95 ? .25 : 0];
  }
}
export const brain = (n: number) => compose(n, 23, [
  [82, cortex],
  // Cerebellum with its fine horizontal leaves.
  [10, (r) => {
    const a = r() * TAU, u = Math.round((r() * 2 - 1) * 8) / 8 + (r() - .5) * .03, q = Math.sqrt(Math.max(0, 1 - u * u));
    return [q * Math.cos(a) * .36, -.34 + u * .17, -.5 + q * Math.sin(a) * .25, 0];
  }],
  [5, (r) => { const t = r(), a = r() * TAU, w = .1 - .03 * t; return [Math.cos(a) * w, -.3 - .52 * t, -.24 - .12 * t + Math.sin(a) * w, 0]; }],
  // Synapses inside.
  [3, (r) => { const a = r() * TAU, u = r() * 2 - 1, d = Math.cbrt(r()) * .8, q = Math.sqrt(1 - u * u); return [q * Math.cos(a) * d * .52, u * d * .4 + .1, q * Math.sin(a) * d * .74, .8]; }],
]);

/* ── Product: a laptop running a live dashboard ────────────────────────── */
const TILT = .2;
/* Screen coordinates (-1..1, 0..1) into the tilted lid. */
const lid = (x: number, y: number, lift = 0, heat = 0): Point => [x * .86, -.44 + y * 1.06 * Math.cos(TILT), -.4 - y * 1.06 * Math.sin(TILT) + lift, heat];
const deck = (x: number, d: number, heat = 0): Point => [x * (.86 + d * .05), -.46 - d * .16, -.4 + d * .98, heat];
const edge = (r: () => number, x0: number, y0: number, x1: number, y1: number): [number, number] => {
  const w = x1 - x0, h = y1 - y0, t = r() * 2 * (w + h);
  return t < w ? [x0 + t, y0] : t < 2 * w ? [x0 + t - w, y1] : t < 2 * w + h ? [x0, y0 + t - 2 * w] : [x1, y0 + t - 2 * w - h];
};
const trace = (x: number) => .5 + .12 * Math.sin(x * 4.2 + .6) + .07 * Math.sin(x * 9) + x * .09;
export function laptop(n: number) {
  const points = compose(n, 37, laptopParts);
  // Centre it in the frame, a little smaller than the other two.
  for (let i = 0; i < points.length; i += 4) { points[i] *= .9; points[i + 1] = points[i + 1] * .9 + .12; points[i + 2] *= .9; }
  return points;
}
const laptopParts: [number, (r: () => number) => Point][] = [
  [17, (r) => { const [x, y] = edge(r, -1, 0, 1, 1); return lid(x, y, (r() - .5) * .025, .12); }],
  [4, (r) => lid(-.94 + r() * 1.88, .885, 0, 0)],
  [2, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * .018; return lid(-.9 + Math.floor(r() * 3) * .065 + Math.cos(a) * d, .94 + Math.sin(a) * d * .8, 0, .5); }],
  // Sidebar.
  [4, (r) => lid(-.58, r() * .885, 0, 0)],
  [5, (r) => { const row = Math.floor(r() * 5); return lid(-.9 + r() * (row === 1 ? .26 : .2), .78 - row * .11 + (r() - .5) * .022, 0, row === 1 ? .8 : 0); }],
  // Three cards floating off the glass.
  [8, (r) => { const c = Math.floor(r() * 3), [x, y] = edge(r, -.48 + c * .49, .69, -.06 + c * .49, .83); return lid(x, y, .08, .1); }],
  [4, (r) => { const c = Math.floor(r() * 3); return lid(-.44 + c * .49 + r() * .2, .76 + (r() - .5) * .025, .08, c === 2 ? .9 : .2); }],
  // Area chart.
  [12, (r) => { const x = -.48 + r() * 1.4; return lid(x, trace(x) * .95 + (r() - .5) * .008, .05, 1); }],
  [11, (r) => { const x = -.48 + Math.round(r() * 46) / 46 * 1.4; return lid(x, .08 + (trace(x) * .95 - .08) * Math.sqrt(r()), .03, 0); }],
  [3, (r) => lid(-.48 + r() * 1.4, .08, 0, 0)],
  // Deck, keys and trackpad.
  [11, (r) => { const [x, d] = edge(r, -1, 0, 1, 1); return deck(x, d, .1); }],
  [14, (r) => { const col = Math.floor(r() * 13), row = Math.floor(r() * 4), [x, d] = edge(r, 0, 0, 1, 1); return deck(-.86 + (col + x * .74) * .134, .12 + (row + d * .72) * .115, 0); }],
  [5, (r) => { const [x, d] = edge(r, -.26, .66, .26, .92); return deck(x, d, 0); }],
];

/* Reorder a cloud so point i lands in the same neighbourhood on every shape:
   equal-count horizontal bands from top to bottom, each band ordered by angle
   round the vertical axis. Morphs then flow top to bottom and round, instead of
   every point flying across the shape to a random partner. */
export function align(points: Float32Array<ArrayBuffer>, bands = 96): Float32Array<ArrayBuffer> {
  const n = points.length / 4, order = Array.from({ length: n }, (_, i) => i);
  order.sort((a, b) => points[b * 4 + 1] - points[a * 4 + 1]);
  const out = new Float32Array(points.length), size = Math.ceil(n / bands);
  for (let start = 0; start < n; start += size) {
    const band = order.slice(start, start + size);
    band.sort((a, b) => Math.atan2(points[a * 4 + 2], points[a * 4]) - Math.atan2(points[b * 4 + 2], points[b * 4]));
    band.forEach((src, k) => out.set(points.subarray(src * 4, src * 4 + 4), (start + k) * 4));
  }
  return out;
}
