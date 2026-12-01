// The constellation (Jared, 2026-12-01): once you've left your star, clicking any star in connect
// draws faint gold lines out from it until every visitor star is joined, holds, then fades.
// - Shape: a minimum spanning tree (MST) over the stars' on-screen pixels. Every star joined by the
//   shortest total line, no loops, so it reads like a drawn constellation rather than a web. It's
//   deterministic: the shape only changes when a star is added or removed (or the screen resizes).
// - Reveal, "Bloom" (Jared, 2026-12-01, over hand trace, ignite and a flowing current): lines start
//   in order of their distance from the clicked star along the tree, each growing from parent to
//   child with an ease-out, so the same shape unfolds differently depending on where you click.
// - Look: 1-pixel Sun gold lines on the low-res canvas (Bresenham), on the 4px grid like the stars,
//   running into each star's center (the star is drawn on top) and never behind text (starless.ts).
//   Chosen by Jared 2026-12-01 over smooth, glowing and dashed lines.
// - Glow: each star flares past full brightness when its line lands (the clicked star at the click),
//   settles, and dims back as the lines fade (starPop). Its pixels brighten (drawVisitorStars) and it
//   gets a soft gold glow at full screen resolution (drawStarGlow) — off the pixel grid on purpose,
//   and only while a constellation shows (Jared, 2026-12-01).
// The math (tree, order, timing) is plain and tested; drawConstellation and drawStarGlow are the
// only canvas code.

import { isBehindText, type PixelBox } from "./starless";
import { skyToPixel, type SkyFrame, type VisitorSky } from "./visitorStars";
import type { VisitorStar } from "@/lib/stars/types";

type Point = { x: number; y: number };

/** One line of the reveal: from a star already reached (`from`) to a new one (`to`), by index. */
export type RevealEdge = { from: number; to: number; depth: number };

/** Line starts spread over this long, by each line's distance from the clicked star along the tree. */
export const SPREAD_MS = 1300;
/** How long one line takes to grow (ease-out cubic: a fast start and a soft landing). */
export const EDGE_MS = 320;
/** A star's flare when its line lands: up to FLARE_PEAK over the first FLARE_RISE of FLARE_MS, then settles at 1. */
export const FLARE_MS = 450;
export const FLARE_PEAK = 1.7;
const FLARE_RISE = 0.3;
/** The whole reveal: the last line's start, its growth and its star's flare. */
export const REVEAL_MS = SPREAD_MS + EDGE_MS + FLARE_MS;
/** How long the full constellation holds after the reveal, before fading. */
export const HOLD_MS = 5000;
/** The fade out. */
export const CONSTELLATION_FADE_MS = 600;
/** Line strength relative to the sky's star level (the stars are 0.6–1.0). */
export const LINE_ALPHA = 0.35;
/** The soft glow: its radius in sky pixels, and its center strength at glow 1. */
const GLOW_RADIUS = 5;
const GLOW_ALPHA = 0.32;
/** The soft glow stops growing past this, so the flare's peak doesn't bloom into a blob. */
const GLOW_CAP = 1.4;

const GOLD = "255,212,138"; // Sun gold, #FFD48A, same as the visitor stars
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * The minimum spanning tree's edges over `points` (Prim's algorithm, O(n²): fine for the ≤500
 * stars the store keeps, and computed once per star list and screen size, not per frame).
 * Returns n−1 [a, b] index pairs, or none for fewer than two points.
 */
export function spanningTree(points: readonly Point[]): [number, number][] {
  const n = points.length;
  if (n < 2) return [];
  const inTree = new Array<boolean>(n).fill(false);
  // For each star not in the tree yet: the closest tree star and the squared distance to it.
  const best = new Array<number>(n).fill(Infinity);
  const link = new Array<number>(n).fill(-1);
  const edges: [number, number][] = [];
  let current = 0;
  inTree[0] = true;
  for (let added = 1; added < n; added++) {
    const c = points[current];
    let next = -1;
    for (let i = 0; i < n; i++) {
      if (inTree[i]) continue;
      const d = (points[i].x - c.x) ** 2 + (points[i].y - c.y) ** 2;
      if (d < best[i]) {
        best[i] = d;
        link[i] = current;
      }
      if (next === -1 || best[i] < best[next]) next = i;
    }
    inTree[next] = true;
    edges.push([link[next], next]);
    current = next;
  }
  return edges;
}

/**
 * The tree walked breadth first from `origin`: each edge pointing away from it, with its depth
 * (0 for the clicked star's own lines), so every `from` comes before its `to`. Ties keep the tree's
 * edge order.
 */
export function revealOrder(n: number, edges: readonly [number, number][], origin: number): RevealEdge[] {
  if (origin < 0 || origin >= n) return [];
  const neighbors: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    neighbors[a].push(b);
    neighbors[b].push(a);
  }
  const depthOf = new Array<number>(n).fill(-1);
  depthOf[origin] = 0;
  const order: RevealEdge[] = [];
  const queue = [origin];
  for (let head = 0; head < queue.length; head++) {
    const from = queue[head];
    for (const to of neighbors[from]) {
      if (depthOf[to] !== -1) continue;
      depthOf[to] = depthOf[from] + 1;
      order.push({ from, to, depth: depthOf[from] });
      queue.push(to);
    }
  }
  return order;
}

/**
 * Each star's distance from the clicked star, walking along the tree's lines (sky pixels), using
 * the breadth-first `order` so every line's `from` is measured before its `to`. Unreached = Infinity.
 */
export function treeDistances(points: readonly Point[], order: readonly RevealEdge[], origin: number) {
  const dist = new Array<number>(points.length).fill(Infinity);
  if (origin < 0 || origin >= points.length) return dist;
  dist[origin] = 0;
  for (const { from, to } of order) {
    dist[to] = dist[from] + Math.hypot(points[to].x - points[from].x, points[to].y - points[from].y);
  }
  return dist;
}

/** When a line starts growing: its `from` star's share of the furthest tree distance, across SPREAD_MS. */
export const edgeStart = (fromDistance: number, maxDistance: number) =>
  maxDistance > 0 ? (fromDistance / maxDistance) * SPREAD_MS : 0;

/** How far a line that starts at `start` has grown, 0 → 1 (eased), `elapsed` ms after the click. */
export const edgeProgress = (start: number, elapsed: number) => easeOut(clamp01((elapsed - start) / EDGE_MS));

/**
 * A star's glow `elapsed` ms after the click, for a star whose line lands at `landsAt` (0 for the
 * clicked star): 0 before, rising to FLARE_PEAK, then settling at 1. -Infinity clicks (Reduce
 * Motion) give the settled 1 at once, with no flare.
 */
export function starPop(landsAt: number, elapsed: number) {
  const t = (elapsed - landsAt) / FLARE_MS;
  if (!(t > 0)) return 0;
  if (t < FLARE_RISE) return (t / FLARE_RISE) * FLARE_PEAK;
  return FLARE_PEAK - (FLARE_PEAK - 1) * clamp01((t - FLARE_RISE) / (1 - FLARE_RISE));
}

/** The lines' opacity: LINE_ALPHA × the star level, faded out over CONSTELLATION_FADE_MS after `fadingFor` ms. */
export function constellationAlpha(level: number, fadingFor: number | null) {
  return LINE_ALPHA * level * fadeLeft(fadingFor);
}

/** The fade's remaining strength, 1 → 0 over CONSTELLATION_FADE_MS after `fadingFor` ms (null = not fading). */
export const fadeLeft = (fadingFor: number | null) =>
  fadingFor === null ? 1 : 1 - clamp01(fadingFor / CONSTELLATION_FADE_MS);

/** The pixels of a straight line from a to b, inclusive (Bresenham). */
export function linePixels(a: Point, b: Point): Point[] {
  const pixels: Point[] = [];
  let { x, y } = a;
  const dx = Math.abs(b.x - x);
  const dy = -Math.abs(b.y - y);
  const sx = x < b.x ? 1 : -1;
  const sy = y < b.y ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    pixels.push({ x, y });
    if (x === b.x && y === b.y) return pixels;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

/**
 * What's on show: the clicked star's id, when it was clicked (ms, the animation clock;
 * -Infinity = shown at once, for Reduce Motion), and when it started fading, if it has.
 */
export type ShownConstellation = { originId: string; shownAt: number; fadingAt?: number };

// The tree for the current stars and screen, so it isn't rebuilt every frame.
let cache: { stars: readonly VisitorStar[]; mineId: string | undefined; key: string; points: Point[]; ids: string[]; edges: [number, number][] } | null =
  null;

function treeFor({ stars, mine }: VisitorSky, frame: SkyFrame) {
  const key = `${frame.width}|${frame.horizonRow}`;
  const mineId = mine?.star.id;
  if (cache && cache.stars === stars && cache.mineId === mineId && cache.key === key) return cache;
  const all = mine ? [...stars.filter((s) => s.id !== mineId), mine.star] : [...stars];
  const points = all.map((s) => skyToPixel(s, frame));
  cache = { stars, mineId, key, points, ids: all.map((s) => s.id), edges: spanningTree(points) };
  return cache;
}

const NO_GLOW: ReadonlyMap<string, number> = new Map();

/**
 * Paints the constellation onto the low-res sky canvas, before the visitor stars so they sit on
 * top. `level` is the sky's star level; `now` is ms on the animation clock. Returns each star's
 * glow (by id) for drawVisitorStars; empty when nothing is showing.
 */
export function drawConstellation(
  ctx: CanvasRenderingContext2D,
  shown: ShownConstellation | null,
  visitors: VisitorSky,
  frame: SkyFrame,
  level: number,
  now: number,
  textBoxes: readonly PixelBox[] = [],
): ReadonlyMap<string, number> {
  if (!shown || level <= 0) return NO_GLOW;
  const fadingFor = shown.fadingAt === undefined ? null : now - shown.fadingAt;
  const alpha = constellationAlpha(level, fadingFor);
  if (alpha <= 0) return NO_GLOW;
  const { points, ids, edges } = treeFor(visitors, frame);
  const origin = ids.indexOf(shown.originId);
  const order = revealOrder(points.length, edges, origin);
  if (!order.length) return NO_GLOW;
  const elapsed = now - shown.shownAt;
  const dist = treeDistances(points, order, origin);
  const maxDistance = Math.max(...dist.filter(Number.isFinite));
  const fade = fadeLeft(fadingFor);

  const glow = new Map<string, number>();
  const lit = (i: number, landsAt: number) => {
    // A star behind text doesn't glow (neither brighter pixels nor the soft glow), so the text
    // stays readable.
    if (isBehindText(points[i].x, points[i].y, textBoxes)) return;
    const g = starPop(landsAt, elapsed) * fade;
    if (g > 0) glow.set(ids[i], g);
  };
  lit(origin, 0);

  for (const { from, to } of order) {
    const start = edgeStart(dist[from], maxDistance);
    lit(to, start + EDGE_MS);
    const progress = edgeProgress(start, elapsed);
    if (progress <= 0) continue;
    const line = linePixels(points[from], points[to]);
    const end = Math.ceil(line.length * progress);
    for (let i = 0; i < end; i++) {
      const p = line[i];
      if (isBehindText(p.x, p.y, textBoxes)) continue;
      ctx.fillStyle = `rgba(${GOLD},${alpha})`;
      ctx.fillRect(p.x, p.y, 1, 1);
    }
  }
  return glow;
}

/**
 * Paints the glowing stars' soft gold glow onto `ctx`, a full-resolution canvas in CSS pixels
 * (Sky.tsx sets the device-pixel transform). Added on top ("lighter") so it brightens the sky
 * under it. `pixel` is CSS pixels per sky pixel.
 */
export function drawStarGlow(
  ctx: CanvasRenderingContext2D,
  glow: ReadonlyMap<string, number>,
  visitors: VisitorSky,
  frame: SkyFrame,
  level: number,
  pixel: number,
) {
  if (!glow.size || level <= 0) return;
  const { points, ids } = treeFor(visitors, frame);
  const radius = GLOW_RADIUS * pixel;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ids.forEach((id, i) => {
    const g = glow.get(id);
    if (!g) return;
    const a = GLOW_ALPHA * Math.min(g, GLOW_CAP) * level;
    const x = (points[i].x + 0.5) * pixel;
    const y = (points[i].y + 0.5) * pixel;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${GOLD},${a})`);
    gradient.addColorStop(0.35, `rgba(${GOLD},${a * 0.31})`);
    gradient.addColorStop(1, `rgba(${GOLD},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  });
  ctx.restore();
}
