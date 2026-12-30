import { useId } from "react";
import { linePixels } from "@/lib/sky/constellation";

// The 404 page's constellation: one star is gone, and dashed lines point at the empty spot
// (Jared, 2026-12-29). Drawn like the leave-a-star constellation (constellation.ts): 1-pixel lines
// on the sky's 4px grid, cross-shaped stars, a soft glow. Gold on the dark sky, plum on the light
// one (the accent color). Still, and decorative: the page's text says what happened.

type Point = { x: number; y: number };

// In sky pixels (4 CSS pixels each) at scale 1.
const STARS: Point[] = [
  { x: 0, y: 9 },
  { x: 15, y: 3 },
  { x: 29, y: 12 },
  { x: 45, y: 14 },
  { x: 42, y: 38 },
  { x: 70, y: 46 },
  { x: 60, y: 27 },
  { x: 22, y: 30 },
];
const LINES = [[0, 1], [1, 2], [2, 3], [3, 6], [4, 5], [5, 6], [2, 7], [7, 4]];
const MISSING: Point = { x: 74, y: 8 };
/** The stars whose lines led to the missing one. */
const LED_TO_IT = [3, 6];
/** The ring of dots where it was. */
const RING = [[0, -3], [2, -2], [3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2]];

const PIXEL = 4;
const PAD = 3; // room for the ring and the stars' arms

/** One sky pixel. */
const Dot = ({ x, y, opacity }: Point & { opacity: number }) => (
  <rect x={x} y={y} width="1" height="1" opacity={opacity} />
);

/** `scale` spreads the stars apart; the pixels stay 4px. */
export default function MissingStar({ scale, className = "" }: { scale: number; className?: string }) {
  const glow = useId();
  const at = (p: Point) => ({ x: Math.round(p.x * scale), y: Math.round(p.y * scale) });
  const stars = STARS.map(at);
  const missing = at(MISSING);
  const width = missing.x + 2 * PAD + 1;
  const height = Math.max(...stars.map((s) => s.y)) + 2 * PAD + 1;

  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${width} ${height}`}
      width={width * PIXEL}
      height={height * PIXEL}
      fill="currentColor"
      className={`max-w-none overflow-visible text-accent ${className}`}
      aria-hidden="true"
    >
      <radialGradient id={glow}>
        <stop offset="0" stopColor="currentColor" stopOpacity="0.4" />
        <stop offset="0.35" stopColor="currentColor" stopOpacity="0.13" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>
      {stars.map(({ x, y }, i) => (
        <circle key={i} cx={x + 0.5} cy={y + 0.5} r={isBright(i) ? 6.5 : 5} fill={`url(#${glow})`} />
      ))}

      <g shapeRendering="crispEdges">
        {LINES.map(([a, b]) => (
          <g key={`${a}-${b}`}>
            {between(stars[a], stars[b]).map((p) => (
              <Dot key={`${p.x} ${p.y}`} {...p} opacity={0.45} />
            ))}
          </g>
        ))}
        {/* Dashes: two pixels on, two off, stopping short of the ring. */}
        {LED_TO_IT.map((i) => (
          <g key={i}>
            {between(stars[i], missing)
              .filter((_, n) => n % 4 < 2)
              .slice(0, -2)
              .map((p) => (
                <Dot key={`${p.x} ${p.y}`} {...p} opacity={0.4} />
              ))}
          </g>
        ))}
        {RING.map(([dx, dy]) => (
          <Dot key={`${dx} ${dy}`} x={missing.x + dx} y={missing.y + dy} opacity={0.75} />
        ))}
        {stars.map(({ x, y }, i) => (
          <g key={i}>
            <Dot x={x} y={y} opacity={1} />
            {ARMS.map(([dx, dy]) => (
              <Dot key={`${dx} ${dy}`} x={x + dx} y={y + dy} opacity={0.65} />
            ))}
            {isBright(i) &&
              ARMS.map(([dx, dy]) => <Dot key={`${dx} ${dy}`} x={x + 2 * dx} y={y + 2 * dy} opacity={0.3} />)}
          </g>
        ))}
      </g>
    </svg>
  );
}

const ARMS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Every third star is a little bigger and brighter. */
const isBright = (i: number) => i % 3 === 0;
/** A line's pixels without its two ends, where the stars are. */
const between = (a: Point, b: Point) =>
  linePixels(a, b).filter((p) => !(p.x === a.x && p.y === a.y) && !(p.x === b.x && p.y === b.y));
