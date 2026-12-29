// The 24-hour sky's math (docs/visual-system.md → 24-hour sky), used by sky modes 2 and 3:
// an hour in (0–24), colors and values out. No canvas or React here, so it's easy to test
// (hours.test.ts). Ported from the approved mockup's `keyAt()`, `starA()` and `dayness()`.
// Scroll mode keeps its own math in blend.ts; it's the 18.5 → 19.6 → 21 stretch of this clock.

import { mixKeyframes, smoothstep } from "./blend";
import {
  afternoon,
  dawn,
  dusk,
  goldenHour,
  midday,
  midnight,
  night,
  sunrise,
  type SkyKeyframe,
} from "./palette";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Wraps any hour onto the clock: -1 → 23, 25 → 1, 24 → 0. Hours already on the clock come back
 * untouched; the usual ((h % 24) + 24) % 24 would turn 6.2 into 6.1999….
 */
export function wrapHour(hour: number) {
  const h = hour % 24;
  return h < 0 ? h + 24 : h + 0; // + 0 turns -0 into 0
}

// Hour → keyframe, in order around the clock. Midnight is at both ends so 21 → 24 blends night
// into midnight. The afternoon holds until 17:15 and golden hour is there by 17:30 (Jared,
// 2026-12-29): spread over the hours from 16:00 to 18:30, the sky was too dark for navy text and too
// pale for cream for most of them. Sunrise is quick too, 6:30 to 6:48, for the same reason. Both
// fit between two of the dial's 15-minute stops, so no stop lands on the change.
const DAY_CYCLE: [number, SkyKeyframe][] = [
  [0, midnight],
  [5.3, dawn],
  [6.5, dawn],
  [6.8, sunrise],
  [12, midday],
  [16, afternoon],
  [17.25, afternoon],
  [17.5, goldenHour],
  [18.5, goldenHour],
  [19.6, dusk],
  [21, night],
  [24, midnight],
];

/**
 * The sun's center in the 680×380 design space: an arc from 6:00 (left) to 20:30 (right),
 * highest early in the afternoon. Before 6:00 and after 20:30 it rests below the horizon.
 */
export function sunAt(hour: number) {
  const f = clamp01((wrapHour(hour) - 6) / 14.5);
  const height = Math.sin(Math.PI * f);
  return { x: 85 + 482 * f, y: 330 - 148 * height };
}

/** Star level in the fixed modes: full 21:00–4:48, fading out by 6:12 and back in from 19:36. */
export function starsAtHour(hour: number) {
  const h = wrapHour(hour);
  if (h >= 21 || h < 4.8) return 1;
  if (h >= 19.6) return (h - 19.6) / 1.4;
  if (h < 6.2) return 1 - (h - 4.8) / 1.4;
  return 0;
}

/** Grain opacity by hour: lightest in daylight, 0.22 under full stars. */
export const grainAtHour = (hour: number) => 0.07 + 0.15 * starsAtHour(hour);

/**
 * How much of the day text theme applies, 0–1: rises 6:30 → 6:48 with the sun and
 * falls 17:15 → 17:30 as it sets. The text colors, tints and vignette blend with it.
 */
export function dayness(hour: number) {
  const h = wrapHour(hour);
  if (h < 6.5 || h > 17.5) return 0;
  if (h < 6.8) return (h - 6.5) / 0.3;
  if (h > 17.25) return (17.5 - h) / 0.25;
  return 1;
}

// The middle of sunrise and of sunset, where the sky is too dark for navy text and too pale for
// cream (Jared, 2026-12-29). No dial stop lands in them.
const UNREADABLE: [number, number][] = [
  [6 + 35 / 60, 6 + 43 / 60],
  [17 + 21 / 60, 17 + 27 / 60],
];

/**
 * The hour "my time" shows for a clock hour: the same one, except in the middle of sunrise and
 * sunset, where it holds at whichever end is nearer. The sky is at most 4 minutes off.
 */
export function readableHour(hour: number) {
  const h = wrapHour(hour);
  for (const [start, end] of UNREADABLE) {
    if (h > start && h < end) return h < (start + end) / 2 ? start : end;
  }
  return h;
}

/**
 * How much mist lies over the scene, 0–1 (Jared, 2026-12-28). It keeps the sea light enough for navy
 * text. In the morning the sea is still dark from sunrise when the text turns navy, so the mist
 * comes in with the day theme and burns off by noon. A thinner one gathers from 15:30 to 16:45 and
 * goes with the day theme at sunset.
 */
export function mistAtHour(hour: number) {
  const h = wrapHour(hour);
  const mist = h < 12 ? (12 - h) / 5.2 : Math.min(0.6, (0.6 * (h - 15.5)) / 1.25);
  return dayness(h) * clamp01(mist);
}

/**
 * How strong the plum shade over dawn and sunset is at full reading depth, 0–1. At sunset it comes
 * in as the text turns cream, is full until 18:30 and gone by 20:30; before sunrise it gathers from
 * 2:30, is full by 5:00 and goes as the text turns navy. Without it cream text vanishes crossing
 * the sun and the horizon. Fixed modes only: scroll mode has horizonBandAtScroll instead.
 */
export function horizonShadeAtHour(hour: number) {
  const h = wrapHour(hour);
  const near = h < 12 ? (h - 2.5) / 2.5 : (20.5 - h) / 2;
  return 0.6 * (1 - dayness(h)) * clamp01(near);
}

/**
 * How far into the page's text the visitor is, 0–1, from how many screens they've scrolled. The
 * hero keeps its full sunset; the shade comes in over 1.6 screens, slowly enough not to be noticed
 * (over half a screen it was; Jared, 2026-12-28).
 */
export const readingDepth = (screens: number) => smoothstep(screens, 0, 1.6);

/**
 * How strong scroll mode's plum band at the horizon is, 0–1 (Jared, 2026-12-29). It comes in with
 * the reading depth, holds until 45% down the page and is gone by 75%, where the sky is dark enough
 * without it. The band dims the sunset's bright strip instead of bringing the night sooner.
 */
export function horizonBandAtScroll(t: number, screens: number) {
  return 0.6 * readingDepth(screens) * clamp01((0.75 - t) / 0.3);
}

/** The hour that scroll progress t stands for: golden hour (0) → dusk (0.5) → night (1). */
export function hourAtScroll(t: number) {
  const p = clamp01(t);
  return p < 0.5 ? 18.5 + 1.1 * (p / 0.5) : 19.6 + 1.4 * ((p - 0.5) / 0.5);
}

/** A keyframe plus what only the fixed modes have: a moving sun x (scroll mode keeps it put) and mist. */
export type HourSky = SkyKeyframe & { sunX: number; mist: number };

/** The sky at any hour: neighboring keyframes mixed channel by channel, the sun on its arc. */
export function keyframeAtHour(hour: number): HourSky {
  const h = wrapHour(hour);
  let i = 0;
  while (DAY_CYCLE[i + 1][0] <= h) i++;
  const [startHour, a] = DAY_CYCLE[i];
  const [endHour, b] = DAY_CYCLE[i + 1];
  const sun = sunAt(h);
  return {
    ...mixKeyframes(a, b, (h - startHour) / (endHour - startHour)),
    sunX: sun.x,
    sunY: sun.y,
    stars: starsAtHour(h),
    mist: mistAtHour(h),
  };
}

// Names for the dial's readout: the keyframe this hour is on or past (the mockup's `hourName`).
const HOUR_NAMES: [number, string][] = [
  [0, "midnight"],
  [5.3, "dawn"],
  [6.8, "sunrise"],
  [12, "midday"],
  [16, "afternoon"],
  [17.5, "golden hour"],
  [19.6, "dusk"],
  [21, "night"],
];

/** The dial's name for an hour: 4:00 → "midnight", 7:00 → "sunrise", 19:00 → "golden hour". */
export function hourName(hour: number) {
  const h = wrapHour(hour);
  let name = HOUR_NAMES[0][1];
  for (const [start, n] of HOUR_NAMES) if (h >= start) name = n;
  return name;
}

/** An hour as a clock time: 19.5 → "7:30 pm", 0 → "12:00 am". */
export function formatHour(hour: number) {
  const h = wrapHour(hour);
  let hours = Math.floor(h);
  let minutes = Math.round((h - hours) * 60);
  if (minutes === 60) {
    hours = (hours + 1) % 24;
    minutes = 0;
  }
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
}

/** Whether the sky reads as night (more than half the stars out): the light/dark button then offers the day. */
export const isDarkHour = (hour: number) => starsAtHour(hour) > 0.5;

/** How long a mode or hour change takes to glide around the clock (docs/visual-system.md → Mode behavior). */
export const GLIDE_S = 1.2;

/**
 * The shorter way around the clock from one hour to another, in hours: 23 → 1 is +2, 1 → 23
 * is −2. A 12-hour tie goes forward (midday → midnight sets through dusk).
 */
export function shorterWay(from: number, to: number) {
  const ahead = wrapHour(to - from);
  return ahead > 12 ? ahead - 24 : ahead;
}

/** The hour `progress` (0–1) of the way through a glide of `delta` hours from `from`, eased with smoothstep. */
export const glideHour = (from: number, delta: number, progress: number) =>
  wrapHour(from + delta * smoothstep(progress, 0, 1));
