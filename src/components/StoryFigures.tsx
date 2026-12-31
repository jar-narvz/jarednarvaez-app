import FocusImage from "@/components/FocusImage";

// Figures inside a project essay (MDX): one image (caption optional), or the rejected/chosen pair.

type Fig = { src: string; alt: string; caption: string };
/** The image's size in px, to frame it in its own shape instead of cropping it to 16:10. */
type Size = { width?: number; height?: number };

function Caption({ children }: { children: React.ReactNode }) {
  return <figcaption className="mt-1.5 text-[13px] text-ink/70">{children}</figcaption>;
}

/** With a `poster` (its still), `src` is a GIF: it loops while on screen and Reduce Motion shows the
 *  still, like the demos. A GIF also needs its `width` and `height`. */
export function Figure({
  src,
  alt,
  caption,
  width,
  height,
  poster,
}: Omit<Fig, "caption"> & Size & { caption?: string; poster?: string }) {
  const demo = poster && width && height ? { src, poster, width, height, alt } : undefined;
  return (
    <figure className="my-6">
      <FocusImage src={src} alt={alt} width={width} height={height} demo={demo} />
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

/** Rejected first in the DOM, so it stacks first on phones; it's dimmed, the chosen one is not. */
export function Pair({ rejected, chosen }: { rejected: Fig; chosen: Fig }) {
  return (
    <div className="my-6 grid gap-3.5 sm:grid-cols-2">
      <figure>
        <FocusImage src={rejected.src} alt={rejected.alt} dimmed />
        <Caption>{rejected.caption}</Caption>
      </figure>
      <figure>
        <FocusImage src={chosen.src} alt={chosen.alt} />
        <Caption>{chosen.caption}</Caption>
      </figure>
    </div>
  );
}
