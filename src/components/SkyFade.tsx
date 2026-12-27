import "./SkyFade.css";

// What keeps the nav (and a story's star bar) readable over the page without a visible background:
// a copy of the sky's own top strip, laid over the text and fading out at the bottom (chosen by
// Jared from mockups, 2026-12-27). It is the same picture in the same place, so all you see is text
// dissolving into the sky. Sky and SubpageSky each render one and copy into it as they paint. How
// far down it reaches is in SkyFade.css, driven by NavShell's data-nav.

/** How much of the sky is copied (px): the tallest fade in SkyFade.css, plus some room. */
const HEIGHT = 200;

/** Copies the top of a full-screen sky layer into its canvas here. */
export function copyTop(from: HTMLCanvasElement, to: HTMLCanvasElement | null) {
  // The layers set their own size in px, so this reads no layout.
  const cssHeight = parseFloat(from.style.height);
  if (!to || !cssHeight || !from.width) return;
  const rows = Math.min(from.height, Math.ceil((HEIGHT * from.height) / cssHeight));
  if (to.width !== from.width || to.height !== rows) {
    to.width = from.width;
    to.height = rows;
  }
  to.style.width = from.style.width;
  to.style.height = `${(rows * cssHeight) / from.height}px`;
  const ctx = to.getContext("2d")!;
  ctx.clearRect(0, 0, to.width, rows);
  ctx.drawImage(from, 0, 0, from.width, rows, 0, 0, from.width, rows);
}

type CanvasRef = React.RefObject<HTMLCanvasElement | null>;

/** The same layers as the sky, in the same order; the glow (constellation) is only on home. */
export default function SkyFade({ skyRef, glowRef, grainRef }: { skyRef: CanvasRef; glowRef?: CanvasRef; grainRef: CanvasRef }) {
  return (
    <div className="sky-fade" aria-hidden="true">
      <canvas ref={skyRef} className="[image-rendering:pixelated]" />
      {glowRef && <canvas ref={glowRef} />}
      <canvas ref={grainRef} className="opacity-(--grain) mix-blend-overlay" />
    </div>
  );
}
