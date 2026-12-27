// The star bar's moving star ("hop", chosen by Jared in the lab, 2026-12-27). While you scroll it
// waits on a section's star, then springs to the next one. When a click jumps the page, it instead
// travels in step with the page, so it is never ahead of the scroll and never stops on the way.

/** How hard the spring pulls, and its drag: 0.6 of the drag that would stop it overshooting. */
const PULL = 210;
const DRAG = 2 * Math.sqrt(PULL) * 0.6;
/** Longest gap (s) caught up on at once: slow phones keep real time, a hidden tab can't skip ahead. */
const MAX_GAP = 0.1;
/** The spring is worked out in steps this small (s), so it moves the same at any frame rate. */
const STEP = 0.008;

export type Moving = { x: number; v: number };

/** The star after `seconds` more of being pulled to `target` (px, px/s). */
export function spring({ x, v }: Moving, target: number, seconds: number): Moving {
  const gap = Math.min(MAX_GAP, seconds);
  const steps = Math.max(1, Math.ceil(gap / STEP));
  const dt = gap / steps;
  for (let i = 0; i < steps; i++) {
    v += (PULL * (target - x) - DRAG * v) * dt;
    x += v * dt;
  }
  return { x, v };
}

export const isSettled = ({ x, v }: Moving, target: number) =>
  Math.abs(v) < 0.5 && Math.abs(target - x) < 0.1;

/** A click's trip: which stop it ends on, where the star was, and the page's scroll from and to. */
export type Trip = { stop: number; fromX: number; fromY: number; toY: number };

/** The star has covered the same share of its trip as the page has. */
export function tripX(trip: Trip, toX: number, scrollY: number): number {
  const done = (scrollY - trip.fromY) / (trip.toY - trip.fromY || 1);
  return trip.fromX + (toX - trip.fromX) * Math.min(1, Math.max(0, done));
}

/** How close counts as "merging" with a star (px): 26, or less when stars are packed on a phone. */
export function mergeReach(stars: number[]): number {
  const gaps = stars.slice(1).map((star, i) => star - stars[i]);
  return Math.max(1, Math.min(26, ...gaps.map((gap) => gap * 0.4)));
}

/** 0 when the moving star is out of reach, 1 when it sits exactly on the section's star. */
export const mergeAmount = (x: number, star: number, reach: number) =>
  Math.max(0, 1 - Math.abs(x - star) / reach);
