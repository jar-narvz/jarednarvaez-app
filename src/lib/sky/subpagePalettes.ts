// Subpage palettes (docs/visual-system.md → Subpages → Palettes, decided 2026-10-30), each in a
// dark and a light version, drawn with the abstract scene (abstractScene.ts). Dark takes the
// evening text theme, light the day theme. /projects and the write-ups use teal sea; blue hour
// (the scrapbook, tentative) joins when /scrapbook is designed.

import { grainAtHour, keyframeAtHour } from "./hours";
import { dusk, type SkyKeyframe } from "./palette";

/** `menu` colors the phone menu's tint and text glow; without it the menu uses the page's own tint. */
export type SubpageLook = { sky: SkyKeyframe; grain: number; menu?: string };
export type SubpagePalette = { dark: SubpageLook; light: SubpageLook };

// Unlisted keyframe values (sun disc, water, land, reflection, vignette reach) are dusk's; the
// abstract scene doesn't draw most of them.
const base = (over: Partial<SkyKeyframe>): SkyKeyframe => ({ ...dusk, ...over });

/**
 * Teal sea: deep teal into a dusky clay band (dark); pale seafoam into warm sand (light). The dark
 * bottom was a bright sand (#E8B48A) with a gold glow, where cream text and gold headings washed
 * out; "deeper sand" (Jared, 2026-12-28) keeps it dark enough for 4.5:1 behind text.
 */
export const TEAL_SEA: SubpagePalette = {
  dark: {
    sky: base({
      sky: ["#0E1E2A", "#123A44", "#1B4F55", "#2A6660", "#8C5E4C"],
      clouds: ["#163640", "#1E4C52", "#245C5C", "#2F7468", "#86604F"],
      sun: "#94643F",
      sunY: 300,
      stars: 0.2,
      vignette: "#0A1A22",
      vignetteStrength: 0.5,
    }),
    grain: 0.12,
    // The vignette's deep teal: the evening's plum tint read as purple here (Jared, 2026-12-30).
    menu: "#0A1A22",
  },
  light: {
    sky: base({
      sky: ["#9CCBC4", "#B8DCD6", "#CFE6E2", "#E8F2EE", "#F4E2C4"],
      clouds: ["#F6F4F0", "#F6F4F0", "#F6F4F0", "#F6F4F0", "#F4E6D8"],
      sun: "#FFFBEE",
      sunY: 300,
      stars: 0,
    }),
    grain: 0.07,
  },
};

/**
 * The 404 page: the home page's own sky at midnight (dark) or midday (light), drawn with its coast.
 * An unknown address isn't part of projects, so it gets the home page's sky, not the teal sea.
 */
export const HOME_COAST: SubpagePalette = {
  dark: { sky: keyframeAtHour(0), grain: grainAtHour(0) },
  light: { sky: keyframeAtHour(12), grain: grainAtHour(12) },
};
