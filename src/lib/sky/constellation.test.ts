import { describe, expect, it } from "vitest";
import {
  arrivalTimes,
  CONSTELLATION_FADE_MS,
  constellationAlpha,
  EDGE_MS,
  edgeProgress,
  GLOW_IN_MS,
  LINE_ALPHA,
  linePixels,
  REVEAL_CAP_MS,
  revealOrder,
  revealTiming,
  spanningTree,
  starGlow,
  STEP_MS,
} from "./constellation";

const length = (points: { x: number; y: number }[], edges: [number, number][]) =>
  edges.reduce((sum, [a, b]) => sum + Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y), 0);

describe("spanningTree", () => {
  it("has no edges for zero or one star", () => {
    expect(spanningTree([])).toEqual([]);
    expect(spanningTree([{ x: 3, y: 4 }])).toEqual([]);
  });

  it("joins two stars with one line", () => {
    expect(spanningTree([{ x: 0, y: 0 }, { x: 5, y: 5 }])).toEqual([[0, 1]]);
  });

  it("has n−1 edges that reach every star", () => {
    const points = Array.from({ length: 40 }, (_, i) => ({ x: (i * 37) % 101, y: (i * 53) % 67 }));
    const edges = spanningTree(points);
    expect(edges).toHaveLength(points.length - 1);
    expect(revealOrder(points.length, edges, 0)).toHaveLength(points.length - 1);
  });

  it("takes the short links, not the long way round", () => {
    // A row of stars: the tree is the row itself, never a jump across.
    const row = [0, 10, 20, 30].map((x) => ({ x, y: 0 }));
    expect(length(row, spanningTree(row))).toBe(30);
    // A square with one far star: the far star hangs off its nearest corner.
    const points = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 0, y: 10 },
      { x: 10, y: 10 },
      { x: 40, y: 10 },
    ];
    expect(length(points, spanningTree(points))).toBe(60);
  });
});

describe("revealOrder", () => {
  // A path 0 — 1 — 2 — 3.
  const path: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
  ];

  it("starts at the clicked star and points every line away from it", () => {
    expect(revealOrder(4, path, 2)).toEqual([
      { from: 2, to: 1, depth: 0 },
      { from: 2, to: 3, depth: 0 },
      { from: 1, to: 0, depth: 1 },
    ]);
  });

  it("unfolds the same shape differently from another star", () => {
    expect(revealOrder(4, path, 0).map((e) => e.depth)).toEqual([0, 1, 2]);
  });

  it("draws nothing for a star that isn't there", () => {
    expect(revealOrder(4, path, -1)).toEqual([]);
    expect(revealOrder(1, [], 0)).toEqual([]);
  });
});

describe("revealTiming and edgeProgress", () => {
  it("uses the plain step and line times for a small sky", () => {
    expect(revealTiming(3)).toEqual({ stepMs: STEP_MS, edgeMs: EDGE_MS });
  });

  it("speeds a deep tree up so the reveal fits the cap", () => {
    const deep = 60;
    const t = revealTiming(deep);
    expect(deep * t.stepMs + t.edgeMs).toBeCloseTo(REVEAL_CAP_MS);
  });

  it("grows each level's lines after the one before", () => {
    const t = revealTiming(2);
    expect(edgeProgress(0, 0, t)).toBe(0);
    expect(edgeProgress(0, EDGE_MS / 2, t)).toBeCloseTo(0.5);
    expect(edgeProgress(1, STEP_MS, t)).toBe(0);
    expect(edgeProgress(1, STEP_MS + EDGE_MS, t)).toBe(1);
  });

  it("shows everything at once when the click time is -Infinity (Reduce Motion)", () => {
    expect(edgeProgress(5, 0 - -Infinity, revealTiming(5))).toBe(1);
  });
});

describe("constellationAlpha", () => {
  it("follows the star level and fades out", () => {
    expect(constellationAlpha(1, null)).toBe(LINE_ALPHA);
    expect(constellationAlpha(0.5, null)).toBe(LINE_ALPHA * 0.5);
    expect(constellationAlpha(1, CONSTELLATION_FADE_MS / 2)).toBeCloseTo(LINE_ALPHA / 2);
    expect(constellationAlpha(1, CONSTELLATION_FADE_MS)).toBe(0);
  });
});

describe("linePixels", () => {
  it("covers both ends and every step between", () => {
    expect(linePixels({ x: 0, y: 0 }, { x: 3, y: 0 })).toHaveLength(4);
    expect(linePixels({ x: 2, y: 2 }, { x: 0, y: 0 })).toEqual([
      { x: 2, y: 2 },
      { x: 1, y: 1 },
      { x: 0, y: 0 },
    ]);
    const steep = linePixels({ x: 0, y: 0 }, { x: 2, y: 7 });
    expect(steep).toHaveLength(8);
    expect(steep.at(-1)).toEqual({ x: 2, y: 7 });
  });
});

describe("arrivalTimes and starGlow", () => {
  const path: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
  ];
  const order = revealOrder(4, path, 1);
  const timing = revealTiming(order[order.length - 1].depth);
  const times = arrivalTimes(4, order, 1, timing);

  it("reaches the clicked star first, then each star as its line finishes", () => {
    expect(times[1]).toBe(0);
    expect(times[0]).toBe(EDGE_MS);
    expect(times[2]).toBe(EDGE_MS);
    expect(times[3]).toBe(STEP_MS + EDGE_MS);
  });

  it("leaves a star the wave never reaches dark", () => {
    expect(arrivalTimes(3, [], 0, timing)).toEqual([0, Infinity, Infinity]);
    expect(starGlow(Infinity, 10_000, null)).toBe(0);
  });

  it("glows the clicked star at once and a far star only once its line arrives", () => {
    expect(starGlow(times[1], GLOW_IN_MS, null)).toBe(1);
    expect(starGlow(times[3], EDGE_MS, null)).toBe(0);
    expect(starGlow(times[3], times[3] + GLOW_IN_MS / 2, null)).toBeCloseTo(0.5);
  });

  it("dims back with the fade", () => {
    expect(starGlow(0, 5000, CONSTELLATION_FADE_MS / 2)).toBeCloseTo(0.5);
    expect(starGlow(0, 5000, CONSTELLATION_FADE_MS)).toBe(0);
  });

  it("is full at once under Reduce Motion (clicked at -Infinity)", () => {
    expect(starGlow(times[3], 0 - -Infinity, null)).toBe(1);
  });
});
