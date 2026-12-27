import { describe, expect, it } from "vitest";
import { isSettled, mergeAmount, mergeReach, spring, tripX, type Moving } from "./hopStar";

/** Every position on the way from 0 to `target`, at 60 frames a second. */
function hop(target: number, frames = 120) {
  let star: Moving = { x: 0, v: 0 };
  const path = [];
  for (let i = 0; i < frames; i++) {
    star = spring(star, target, 1 / 60);
    path.push(star.x);
  }
  return { star, path };
}

describe("spring", () => {
  it("overshoots a little, then settles exactly on the star", () => {
    const { star, path } = hop(100);
    expect(Math.max(...path)).toBeGreaterThan(102);
    expect(Math.max(...path)).toBeLessThan(115);
    expect(isSettled(star, 100)).toBe(true);
  });

  it("keeps the same pace on a slow phone", () => {
    let fast: Moving = { x: 0, v: 0 };
    let slow: Moving = { x: 0, v: 0 };
    for (let i = 0; i < 12; i++) fast = spring(fast, 100, 1 / 60);
    for (let i = 0; i < 3; i++) slow = spring(slow, 100, 1 / 15);
    expect(Math.abs(fast.x - slow.x)).toBeLessThan(3);
  });

  it("survives a long gap between frames", () => {
    const star = spring({ x: 0, v: 0 }, 100, 10);
    expect(star.x).toBeGreaterThan(0);
    expect(star.x).toBeLessThan(100);
  });
});

describe("tripX", () => {
  const down = { stop: 3, fromX: 100, fromY: 1000, toY: 3000 };

  it("covers the same share of the trip as the page", () => {
    expect(tripX(down, 500, 1000)).toBe(100);
    expect(tripX(down, 500, 1500)).toBe(200);
    expect(tripX(down, 500, 3000)).toBe(500);
  });

  it("works going up, and never leaves the trip", () => {
    const up = { stop: 0, fromX: 500, fromY: 3000, toY: 1000 };
    expect(tripX(up, 100, 2000)).toBe(300);
    expect(tripX(up, 100, 900)).toBe(100);
  });
});

describe("merging", () => {
  it("is complete on a star and gone out of reach", () => {
    expect(mergeAmount(50, 50, 26)).toBe(1);
    expect(mergeAmount(63, 50, 26)).toBe(0.5);
    expect(mergeAmount(90, 50, 26)).toBe(0);
  });

  it("never reaches two stars at once, even when they are close together", () => {
    const stars = [0, 30, 100];
    const reach = mergeReach(stars);
    expect(mergeAmount(15, stars[0], reach) * mergeAmount(15, stars[1], reach)).toBe(0);
  });

  it("copes with a story that has one section", () => {
    expect(mergeReach([0])).toBe(26);
  });
});
