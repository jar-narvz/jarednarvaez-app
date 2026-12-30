// The coast scene, ported from the prototype's `scene()` (docs/reference/sky-prototype.html).
// Everything is in the prototype's 680×380 design space; render.ts scales it down.

import { withAlpha } from "./blend";
import { DAY_VIGNETTE, type SkyKeyframe } from "./palette";

/**
 * What a scene draws: a keyframe, plus what only the fixed-hour sky sets: the sun's x, the mist and
 * the horizon shade, 0–1 (hours.ts), and dayness, 0–1, which fades the plum vignette into the day's
 * cream one. Without them, as in scroll mode, the sun stays at x=500, the vignette is plum and
 * there's no mist or shade. Scroll mode has the horizon band instead.
 */
export type DrawnSky = SkyKeyframe & { sunX?: number; day?: number; mist?: number; shade?: number; band?: number };

/** A scene the render pipeline can draw: its design-space size and how to paint it at `time` (seconds). */
export type SkyScene = {
  width: number;
  height: number;
  /** Bottom of the star band, in design units. Stars fill the sky from the top down to here. */
  starBand: number;
  /** Where the sea meets the sky, in design units. Visitor star heights are a share of this. */
  horizon: number;
  draw: (ctx: CanvasRenderingContext2D, k: DrawnSky, time: number) => void;
};

const W = 680;
const H = 380;
const HORIZON = 272;
const FULL_TURN = Math.PI * 2;
const SKY_STOPS = [0, 0.35, 0.55, 0.85, 1];

const SUN_X = 500;

// The prototype's stars fill the top 46 of its 95 low-res rows: y=184 here, about the top
// two-thirds of the sky above the horizon.
const STAR_BAND = (46 / 95) * H;

// [x, y, radiusX, radiusY] at their base positions; they sway side to side (cloudDrift).
const CLOUDS: [number, number, number, number][] = [
  [150, 80, 190, 22],
  [520, 108, 170, 20],
  [300, 150, 210, 22],
  [600, 190, 140, 16],
  [420, 210, 190, 16],
];

/** How far cloud `i` has drifted sideways at `time`: up to 14 units, one sway every ~42s (the prototype's). */
const cloudDrift = (time: number, i: number) => Math.sin(time * 0.15 + i) * 14;

/** One radial vignette layer fading out from (x, y). */
function vignetteLayer(
  ctx: CanvasRenderingContext2D,
  color: string,
  strength: number,
  reach: number,
  x: number,
  y: number,
  radius: number,
  width: number,
  height: number,
) {
  const vignette = ctx.createRadialGradient(x, y, 0, x, y, radius * reach);
  vignette.addColorStop(0, withAlpha(color, strength));
  vignette.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

/** The vignette behind the text: the keyframe's plum one, fading into the day's cream haze by dayness. */
function drawVignette(
  ctx: CanvasRenderingContext2D,
  k: DrawnSky,
  x: number,
  y: number,
  radius: number,
  width: number,
  height: number,
) {
  const day = k.day ?? 0;
  if (day < 1) {
    vignetteLayer(ctx, k.vignette, k.vignetteStrength * (1 - day), k.vignetteReach, x, y, radius, width, height);
  }
  if (day > 0) {
    const { color, strength, reach } = DAY_VIGNETTE;
    vignetteLayer(ctx, color, strength * day, reach, x, y, radius, width, height);
  }
}

/** A plum shade over the text: centered at (x, y), nearly even to half its radius, then fading to 0. */
type TextShade = { x: number; y: number; radius: number; strength: number };

// The vignette alone left the hero line under 4.5:1 contrast at golden hour, so a second, flatter
// shade sits over the text (Jared, 2026-12-28). On desktop it's gone before the sun at x=500. On
// phones the text runs the full width, across the clouds and the sun's glow, so it's stronger and
// centered lower, on the hero's small lines (lower and stronger since 2026-12-30, when the hero got
// longer). Evening only: the day theme has its own haze.
const TEXT_SHADE: TextShade = { x: 170, y: 200, radius: 300, strength: 0.3 };
const TALL_TEXT_SHADE: TextShade = { x: 130, y: 440, radius: 330, strength: 0.68 };

function drawTextShade(
  ctx: CanvasRenderingContext2D,
  k: DrawnSky,
  { x, y, radius, strength }: TextShade,
  width: number,
  height: number,
) {
  const alpha = strength * (1 - (k.day ?? 0));
  if (alpha <= 0) return;
  const shade = ctx.createRadialGradient(x, y, 0, x, y, radius);
  shade.addColorStop(0, withAlpha(k.vignette, alpha));
  shade.addColorStop(0.5, withAlpha(k.vignette, alpha * 0.92));
  shade.addColorStop(1, withAlpha(k.vignette, 0));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
}

/** Plum over the whole dawn or sunset, strongest at the horizon, where the sun and its glow are (hours.ts → horizonShadeAtHour). */
function drawHorizonShade(ctx: CanvasRenderingContext2D, k: DrawnSky, width: number, height: number, horizon: number) {
  const shade = k.shade ?? 0;
  if (shade <= 0) return;
  const layer = ctx.createLinearGradient(0, 0, 0, height);
  layer.addColorStop(0, withAlpha(k.vignette, 0.3 * shade));
  layer.addColorStop((horizon / height) * 0.3, withAlpha(k.vignette, 0.6 * shade));
  layer.addColorStop(horizon / height, withAlpha(k.vignette, 0.75 * shade));
  layer.addColorStop(1, withAlpha(k.vignette, 0.45 * shade));
  ctx.fillStyle = layer;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Plum over just the bright strip around the horizon in scroll mode, so the pinks and purples above
 * keep their color (hours.ts → horizonBandAtScroll).
 */
function drawHorizonBand(ctx: CanvasRenderingContext2D, k: DrawnSky, width: number, height: number, horizon: number) {
  const band = k.band ?? 0;
  if (band <= 0) return;
  const at = horizon / height;
  const layer = ctx.createLinearGradient(0, 0, 0, height);
  layer.addColorStop(0, withAlpha(k.vignette, 0));
  layer.addColorStop(at * 0.45, withAlpha(k.vignette, 0.1 * band));
  layer.addColorStop(at * 0.75, withAlpha(k.vignette, 0.6 * band));
  layer.addColorStop(at, withAlpha(k.vignette, 0.75 * band));
  layer.addColorStop(at + (1 - at) * 0.4, withAlpha(k.vignette, 0.85 * band));
  layer.addColorStop(1, withAlpha(k.vignette, 0.8 * band));
  ctx.fillStyle = layer;
  ctx.fillRect(0, 0, width, height);
}

/** Cream mist over the whole scene, thickest over the sea and headlands (hours.ts → mistAtHour). */
function drawMist(ctx: CanvasRenderingContext2D, k: DrawnSky, width: number, height: number, horizon: number) {
  const mist = k.mist ?? 0;
  if (mist <= 0) return;
  const layer = ctx.createLinearGradient(0, 0, 0, height);
  layer.addColorStop(0, withAlpha(DAY_VIGNETTE.color, 0.3 * mist));
  layer.addColorStop((horizon / height) * 0.7, withAlpha(DAY_VIGNETTE.color, 0.3 * mist));
  layer.addColorStop(horizon / height, withAlpha(DAY_VIGNETTE.color, 0.62 * mist));
  layer.addColorStop(1, withAlpha(DAY_VIGNETTE.color, 0.62 * mist));
  ctx.fillStyle = layer;
  ctx.fillRect(0, 0, width, height);
}

function drawCoast(ctx: CanvasRenderingContext2D, k: DrawnSky, time: number) {
  const sunX = k.sunX ?? SUN_X;
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  SKY_STOPS.forEach((stop, i) => sky.addColorStop(stop, k.sky[i]));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, HORIZON);

  CLOUDS.forEach(([x, y, rx, ry], i) => {
    ctx.fillStyle = k.clouds[i];
    ctx.beginPath();
    ctx.ellipse(x + cloudDrift(time, i), y, rx, ry, 0, 0, FULL_TURN);
    ctx.fill();
  });

  // A flat disc; the blur in the pipeline makes its glow.
  ctx.fillStyle = k.sun;
  ctx.beginPath();
  ctx.arc(sunX, k.sunY, 56, 0, FULL_TURN);
  ctx.fill();

  // Far headland along the left, meeting the horizon at x=420.
  ctx.fillStyle = k.land;
  ctx.beginPath();
  ctx.moveTo(0, 248);
  ctx.bezierCurveTo(60, 228, 110, 236, 160, 220);
  ctx.bezierCurveTo(210, 206, 250, 228, 300, 242);
  ctx.bezierCurveTo(340, 254, 380, 262, 420, 272);
  ctx.lineTo(0, HORIZON);
  ctx.fill();

  // Water in three flat bands. Drawn after the sun, so it hides the sun's lower half.
  ctx.fillStyle = k.water[0];
  ctx.fillRect(0, 272, W, 108);
  ctx.fillStyle = k.water[1];
  ctx.fillRect(0, 310, W, 70);
  ctx.fillStyle = k.water[2];
  ctx.fillRect(0, 345, W, 35);

  // The sun's reflection, in the sun's own color (was the prototype's fixed gold #FFD9A0 until
  // Jared compared them side by side, 2026-10-20).
  ctx.globalAlpha = k.reflection;
  ctx.fillStyle = k.sun;
  ctx.beginPath();
  ctx.ellipse(sunX, 320, 40, 60, 0, 0, FULL_TURN);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Dark near ridge in the bottom-left foreground, reaching x=290.
  ctx.fillStyle = k.near;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.bezierCurveTo(40, 290, 70, 296, 110, 284);
  ctx.bezierCurveTo(150, 272, 180, 282, 220, 300);
  ctx.bezierCurveTo(250, 314, 270, 340, 290, 380);
  ctx.lineTo(0, H);
  ctx.fill();

  // Plum vignette behind the name, so text stays readable.
  drawVignette(ctx, k, 100, 150, 380, W, H);
  drawTextShade(ctx, k, TEXT_SHADE, W, H);
  drawHorizonShade(ctx, k, W, H, HORIZON);
  drawHorizonBand(ctx, k, W, H, HORIZON);
  drawMist(ctx, k, W, H, HORIZON);
}

export const coastScene: SkyScene = { width: W, height: H, starBand: STAR_BAND, horizon: HORIZON, draw: drawCoast };

// Portrait version for phones (option C, chosen 2026-10-11). The same coast re-laid in a tall
// 380×760 space: x narrowed (×380/680), the sky stretched (horizon at 600 instead of 272),
// and the vignette moved to where text sits on a phone.
const TW = 380;
const TH = 760;
const T_HORIZON = 600;
const NARROW = TW / W;
const DROP = T_HORIZON - HORIZON;

function drawTallCoast(ctx: CanvasRenderingContext2D, k: DrawnSky, time: number) {
  const sunX = k.sunX ?? SUN_X;
  const sky = ctx.createLinearGradient(0, 0, 0, T_HORIZON);
  SKY_STOPS.forEach((stop, i) => sky.addColorStop(stop, k.sky[i]));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, TW, T_HORIZON);

  CLOUDS.forEach(([x, y, rx, ry], i) => {
    ctx.fillStyle = k.clouds[i];
    ctx.beginPath();
    // The drift narrows with x, so the sway stays in proportion.
    const cx = (x + cloudDrift(time, i)) * NARROW;
    ctx.ellipse(cx, y * (T_HORIZON / HORIZON), rx * NARROW, ry, 0, 0, FULL_TURN);
    ctx.fill();
  });

  // Same height relative to the horizon as the landscape sun, so it sets the same way.
  ctx.fillStyle = k.sun;
  ctx.beginPath();
  ctx.arc(sunX * NARROW, k.sunY + DROP, 44, 0, FULL_TURN);
  ctx.fill();

  ctx.fillStyle = k.land;
  ctx.beginPath();
  ctx.moveTo(0, 248 + DROP);
  ctx.bezierCurveTo(60 * NARROW, 228 + DROP, 110 * NARROW, 236 + DROP, 160 * NARROW, 220 + DROP);
  ctx.bezierCurveTo(210 * NARROW, 206 + DROP, 250 * NARROW, 228 + DROP, 300 * NARROW, 242 + DROP);
  ctx.bezierCurveTo(340 * NARROW, 254 + DROP, 380 * NARROW, 262 + DROP, 420 * NARROW, T_HORIZON);
  ctx.lineTo(0, T_HORIZON);
  ctx.fill();

  ctx.fillStyle = k.water[0];
  ctx.fillRect(0, T_HORIZON, TW, TH - T_HORIZON);
  ctx.fillStyle = k.water[1];
  ctx.fillRect(0, T_HORIZON + 38, TW, TH - T_HORIZON - 38);
  ctx.fillStyle = k.water[2];
  ctx.fillRect(0, T_HORIZON + 73, TW, TH - T_HORIZON - 73);

  ctx.globalAlpha = k.reflection;
  ctx.fillStyle = k.sun;
  ctx.beginPath();
  ctx.ellipse(sunX * NARROW, T_HORIZON + 48, 40 * NARROW, 60, 0, 0, FULL_TURN);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = k.near;
  ctx.beginPath();
  ctx.moveTo(0, 300 + DROP);
  ctx.bezierCurveTo(40 * NARROW, 290 + DROP, 70 * NARROW, 296 + DROP, 110 * NARROW, 284 + DROP);
  ctx.bezierCurveTo(150 * NARROW, 272 + DROP, 180 * NARROW, 282 + DROP, 220 * NARROW, 300 + DROP);
  ctx.bezierCurveTo(250 * NARROW, 314 + DROP, 270 * NARROW, 690, 290 * NARROW, TH);
  ctx.lineTo(0, TH);
  ctx.fill();

  drawVignette(ctx, k, 56, 300, 300, TW, TH);
  drawTextShade(ctx, k, TALL_TEXT_SHADE, TW, TH);
  drawHorizonShade(ctx, k, TW, TH, T_HORIZON);
  drawHorizonBand(ctx, k, TW, TH, T_HORIZON);
  drawMist(ctx, k, TW, TH, T_HORIZON);
}

// Stars fill the same share of the sky as on desktop, measured from the top down to the horizon.
export const tallCoastScene: SkyScene = {
  width: TW,
  height: TH,
  starBand: STAR_BAND * (T_HORIZON / HORIZON),
  horizon: T_HORIZON,
  draw: drawTallCoast,
};
