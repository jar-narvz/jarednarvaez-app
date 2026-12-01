import { describe, expect, it } from "vitest";
import {
  CONSTELLATION_FADE_MS,
  constellationAlpha,
  EDGE_MS,
  edgeProgress,
  edgeStart,
  fadeLeft,
  FLARE_MS,
  FLARE_PEAK,
  LINE_ALPHA,
  linePixels,
  REVEAL_MS,
  revealOrder,
  spanningTree,
  SPREAD_MS,
  starPop,
  treeDistances,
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

describe("treeDistances and edgeStart", () => {
  // A path 0 — 1 — 2 — 3 with lines of 3, 4 and 5 sky pixels.
  const points = [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 3, y: 4 },
    { x: 8, y: 4 },
  ];
  const tree = spanningTree(points);

  it("measures each star along the lines from the clicked star", () => {
    expect(treeDistances(points, revealOrder(4, tree, 0), 0)).toEqual([0, 3, 7, 12]);
    expect(treeDistances(points, revealOrder(4, tree, 2), 2)).toEqual([7, 4, 0, 5]);
  });

  it("leaves stars it can't reach at Infinity", () => {
    expect(treeDistances(points, [], -1)).toEqual([Infinity, Infinity, Infinity, Infinity]);
  });

  it("starts lines by their share of the furthest distance, across the spread", () => {
    expect(edgeStart(0, 12)).toBe(0);
    expect(edgeStart(6, 12)).toBe(SPREAD_MS / 2);
    expect(edgeStart(12, 12)).toBe(SPREAD_MS);
    expect(edgeStart(0, 0)).toBe(0);
  });
});

describe("edgeProgress", () => {
  it("grows with an ease-out: fast at first, soft at the end", () => {
    expect(edgeProgress(100, 100)).toBe(0);
    expect(edgeProgress(100, 100 + EDGE_MS / 2)).toBeCloseTo(0.875);
    expect(edgeProgress(100, 100 + EDGE_MS)).toBe(1);
  });

  it("is fully grown at once under Reduce Motion (clicked at -Infinity)", () => {
    expect(edgeProgress(SPREAD_MS, 0 - -Infinity)).toBe(1);
  });
});

describe("starPop", () => {
  it("is dark until its line lands", () => {
    expect(starPop(500, 0)).toBe(0);
    expect(starPop(500, 500)).toBe(0);
    expect(starPop(Infinity, 10_000)).toBe(0);
  });

  it("flares past full brightness, then settles at 1", () => {
    expect(starPop(0, FLARE_MS * 0.3)).toBeCloseTo(FLARE_PEAK);
    const settling = starPop(0, FLARE_MS * 0.65);
    expect(settling).toBeGreaterThan(1);
    expect(settling).toBeLessThan(FLARE_PEAK);
    expect(starPop(0, FLARE_MS)).toBe(1);
    expect(starPop(0, 5000)).toBe(1);
  });

  it("is settled at once, with no flare, under Reduce Motion", () => {
    expect(starPop(SPREAD_MS + EDGE_MS, 0 - -Infinity)).toBe(1);
  });

  it("makes the reveal last the spread, a line and a flare", () => {
    expect(REVEAL_MS).toBe(SPREAD_MS + EDGE_MS + FLARE_MS);
  });
});

describe("constellationAlpha and fadeLeft", () => {
  it("follows the star level and fades out", () => {
    expect(constellationAlpha(1, null)).toBe(LINE_ALPHA);
    expect(constellationAlpha(0.5, null)).toBe(LINE_ALPHA * 0.5);
    expect(constellationAlpha(1, CONSTELLATION_FADE_MS / 2)).toBeCloseTo(LINE_ALPHA / 2);
    expect(constellationAlpha(1, CONSTELLATION_FADE_MS)).toBe(0);
  });

  it("dims the glow with the lines", () => {
    expect(fadeLeft(null)).toBe(1);
    expect(fadeLeft(CONSTELLATION_FADE_MS / 2)).toBeCloseTo(0.5);
    expect(fadeLeft(CONSTELLATION_FADE_MS * 2)).toBe(0);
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
