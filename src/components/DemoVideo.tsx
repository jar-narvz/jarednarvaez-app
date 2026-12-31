"use client";

import { useState } from "react";

/**
 * A silent looping clip laid over its still (Jared, 2026-12-30: route-impact's clips stuttered as
 * animated WebP at 12 frames a second, and a video runs at 60 in a smaller file). It stays invisible
 * until it's really playing, so the still shows while it loads, or for good where a phone blocks
 * autoplay (Low Power Mode). Decorative: the still under it carries the alt text.
 */
export default function DemoVideo({ src, className = "" }: { src: string; className?: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <video
      src={src}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      className={`pointer-events-none absolute inset-0 size-full object-contain ${playing ? "" : "opacity-0"} ${className}`}
    />
  );
}
