// The constellation (Jared, 2026-12-01): once you've left your star, clicking any star in connect
// draws faint gold lines out from it until every visitor star is joined, holds, then fades.
// - Shape: a minimum spanning tree (MST) over the stars' on-screen pixels. Every star joined by the
//   shortest total line, no loops, so it reads like a drawn constellation rather than a web. It's
//   deterministic: the shape only changes when a star is added or removed (or the screen resizes).
// - Reveal: a breadth-first wave from the clicked star, each line growing from parent to child, so
//   the same shape unfolds differently depending on where you click.
// - Look: 1-pixel Sun gold lines on the low-res canvas (Bresenham), on the 4px grid like the stars,
//   running into each star's center (the star is drawn on top) and never behind text (starless.ts).
//   Chosen by Jared 2026-12-01 over smooth, glowing and dashed lines.
// - Glow: each star brightens as the wave reaches it (the clicked star first) and dims back as the
//   lines fade (starGlow; drawn by drawVisitorStars).
// The math (tree, order, timing) is plain and tested; drawConstellation is the only canvas code.

import { isBehindText, type PixelBox } from "./starless";
import { skyToPixel, type SkyFrame, type VisitorSky } from "./visitorStars";
import type { VisitorStar } from "@/lib/stars/types";

type Point = { x: number; y: number };

/** One line of the reveal: from a star already reached (`from`) to a new one (`to`), by index. */
export type RevealEdge = { from: number; to: number; depth: number };

/** Each depth level of the wave starts this long after the one before. */
export const STEP_MS = 140;
/** How long one line takes to grow. */
export const EDGE_MS = 180;
/** The whole reveal never takes longer than this; deeper trees are sped up to fit. */
export const REVEAL_CAP_MS = 1600;
/** How long the full constellation holds after the reveal cap, before fading. */
export const HOLD_MS = 5000;
/** The fade out. */
export const CONSTELLATION_FADE_MS = 500;
/** Line strength relative to the sky's star level (the stars are 0.6–1.0). */
export const LINE_ALPHA = 0.35;
/** How long a star takes to brighten once the wave reaches it. */
export const GLOW_IN_MS = 220;

const GOLD = "255,212,138"; // Sun gold, #FFD48A, same as the visitor stars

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
 * The order the lines draw in: breadth first from `origin`, each edge pointing away from it,
 * with its depth (0 for the clicked star's own lines). Ties keep the tree's edge order.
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
 * The wave's timing for a tree whose deepest line has depth `maxDepth`: STEP_MS between levels and
 * EDGE_MS per line, both scaled down together if the whole reveal would pass REVEAL_CAP_MS.
 */
export function revealTiming(maxDepth: number) {
  const total = Math.max(0, maxDepth) * STEP_MS + EDGE_MS;
  const scale = total > REVEAL_CAP_MS ? REVEAL_CAP_MS / total : 1;
  return { stepMs: STEP_MS * scale, edgeMs: EDGE_MS * scale };
}

/** How far a line at `depth` has grown, 0 → 1, `elapsed` ms after the click. */
export function edgeProgress(depth: number, elapsed: number, timing: { stepMs: number; edgeMs: number }) {
  return Math.min(1, Math.max(0, (elapsed - depth * timing.stepMs) / timing.edgeMs));
}

/** The lines' opacity: LINE_ALPHA × the star level, faded out over CONSTELLATION_FADE_MS after `fadingFor` ms. */
export function constellationAlpha(level: number, fadingFor: number | null) {
  return LINE_ALPHA * level * fadeLeft(fadingFor);
}

/** The fade's remaining strength, 1 → 0 over CONSTELLATION_FADE_MS after `fadingFor` ms (null = not fading). */
const fadeLeft = (fadingFor: number | null) =>
  fadingFor === null ? 1 : 1 - Math.min(1, Math.max(0, fadingFor / CONSTELLATION_FADE_MS));

/**
 * When the wave reaches each star, in ms after the click: 0 for the clicked star, and for the
 * others the moment their line finishes growing. Stars the wave never reaches stay Infinity.
 */
export function arrivalTimes(n: number, order: readonly RevealEdge[], origin: number, timing: { stepMs: number; edgeMs: number }) {
  const times = new Array<number>(n).fill(Infinity);
  if (origin >= 0 && origin < n) times[origin] = 0;
  for (const { to, depth } of order) times[to] = depth * timing.stepMs + timing.edgeMs;
  return times;
}

/** A star's glow, 0 → 1: eases in over GLOW_IN_MS once the wave arrives, and follows the fade out. */
export function starGlow(arrival: number, elapsed: number, fadingFor: number | null) {
  return Math.min(1, Math.max(0, (elapsed - arrival) / GLOW_IN_MS)) * fadeLeft(fadingFor);
}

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
  const timing = revealTiming(order[order.length - 1].depth);
  const elapsed = now - shown.shownAt;

  const glow = new Map<string, number>();
  arrivalTimes(points.length, order, origin, timing).forEach((arrival, i) => {
    const g = starGlow(arrival, elapsed, fadingFor);
    if (g > 0) glow.set(ids[i], g);
  });

  for (const { from, to, depth } of order) {
    const progress = edgeProgress(depth, elapsed, timing);
    if (progress <= 0) continue;
    const line = linePixels(points[from], points[to]);
    const end = Math.ceil(line.length * progress);
    for (let i = 0; i < end; i++) {
      const p = line[i];
      if (isBehindText(p.x, p.y, textBoxes)) continue;
      // While a line grows, its tip is brighter, like a spark tracing it.
      const tip = progress < 1 && i === end - 1;
      ctx.fillStyle = `rgba(${GOLD},${tip ? Math.min(1, alpha * 2.5) : alpha})`;
      ctx.fillRect(p.x, p.y, 1, 1);
    }
  }
  return glow;
}
