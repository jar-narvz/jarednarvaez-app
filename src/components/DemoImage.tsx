"use client";

import Image from "next/image";
import { useInView } from "motion/react";
import { useRef } from "react";
import DemoVideo from "@/components/DemoVideo";
import ScreenshotViewer from "@/components/ScreenshotViewer";
import type { Demo } from "@/data/projects";
import { useReduceMotion } from "@/lib/useReduceMotion";

/**
 * A project's demo GIF (Jared, 2026-11-06, lab option C), on the /projects cards, the home page and
 * the story pages: it loops while it's on screen, phones too, and shows its still otherwise, since a
 * GIF can't be paused. It restarts each time it returns. Letterboxed in the 16:10 frame, or with
 * `fit` the frame takes the GIF's own shape (story pages, Jared, 2026-12-30). Opens large like a
 * screenshot, in the same shape. Reduce Motion: the still only. A demo can also be a video (.mp4),
 * which plays over its still under the same rules (DemoVideo.tsx).
 */
export default function DemoImage({
  demo,
  className,
  buttonClassName,
  style,
  fit = false,
  width = 400,
  sizes,
  priority = false,
  expandMark = false,
}: {
  demo: Demo;
  /** Classes for the picture: its focus pull, and its 16:10 shape without `fit`. */
  className: string;
  /** Classes for the button around it: its width, and z-10 above a card's link. */
  buttonClassName: string;
  style?: React.CSSProperties;
  /** Shape the frame to the GIF instead of letterboxing it. */
  fit?: boolean;
  /** Width the still is made for. */
  width?: number;
  sizes?: string;
  /** Eager-load the still; for an image above the fold. */
  priority?: boolean;
  /** Show the corner mark that says it opens large (ScreenshotViewer). */
  expandMark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduceMotion = useReduceMotion();
  const ratio = fit ? demo.width / demo.height : 1.6;
  const isVideo = demo.src.endsWith(".mp4");
  const video = isVideo && !reduceMotion ? demo.src : undefined;
  const src = reduceMotion || isVideo ? demo.poster : demo.src;

  return (
    <div ref={ref} className={buttonClassName}>
      <ScreenshotViewer src={src} video={video} alt={demo.alt} contain ratio={ratio} className="w-full rounded-lg" expandMark={expandMark}>
        {/* The focus pull is on the wrapper, so it blurs the still and the video together. */}
        <div style={fit ? { ...style, aspectRatio: ratio } : style} className={`relative overflow-hidden bg-[#141414] ${className}`}>
          <Image
            src={inView ? src : demo.poster}
            alt={demo.alt}
            width={width}
            height={Math.round(width / ratio)}
            sizes={sizes}
            preload={priority}
            // Only the GIF is sent as it is; its still is resized for the page.
            unoptimized={inView && src === demo.src}
            className="size-full object-contain"
          />
          {video && inView && <DemoVideo src={video} />}
        </div>
      </ScreenshotViewer>
    </div>
  );
}
