"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import DemoVideo from "@/components/DemoVideo";

// A screenshot or diagram, large (ScreenshotViewer.tsx). It opens whole with a note under it. A click
// or tap zooms in on that spot, and another zooms back out. Zoomed in, you look around by dragging
// (mouse), scrolling (wheel or trackpad) or swiping. Two fingers pinch it to any size, on a touch
// screen or a trackpad. Chosen by Jared 2026-12-30 for phones (C3), where the viewer is no wider than
// the page and small labels stayed tiny, over turning it sideways, opening it already zoomed in, the
// note alone, and − and + buttons; then for every screen the same day.

/** The viewer's own zoom timing. */
const ZOOM = { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" };
/** Kept clear above and below a diagram that fills the height, for the × and the note (px). */
const CLEAR = 64;
/** Screenshots are 16:10. Zooming in goes by this for a wider frame too: filling the height would
 *  zoom a very wide one far too close on phones. */
const RATIO = 1.6;
/** How far (px) a pressed mouse moves before it's a drag, not a click. */
const DRAG_AFTER = 4;

const MOUSE = "(hover: hover) and (pointer: fine)";
const useMouse = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(MOUSE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(MOUSE).matches,
    () => false,
  );

type DiagramProps = {
  src: string;
  /** A clip to play over `src`, its still. */
  video?: string;
  alt: string;
  /** Letterboxed in its 16:10 frame (a demo that isn't 16:10). */
  contain: boolean;
  /** The frame's width over its height; 16:10 by default. */
  ratio?: number;
  /** Shared with the thumbnail, so the diagram grows out of it. */
  layoutId: string;
  /** Reduce Motion: no animation. */
  instant: boolean;
};

// Memoized so that zooming doesn't re-render it: motion would animate the new size as well.
const Diagram = memo(function Diagram({ src, video, alt, contain, ratio = RATIO, layoutId, instant, frame }: DiagramProps & { frame: React.Ref<HTMLDivElement> }) {
  return (
    <motion.div layoutId={layoutId} transition={instant ? { duration: 0 } : { duration: ZOOM.duration / 1000, ease: [0.2, 0.8, 0.2, 1] }}>
      <div
        ref={frame}
        style={{ aspectRatio: ratio }}
        className="relative w-(--whole) cursor-(--cursor) overflow-hidden rounded-[14px] shadow-[0_20px_60px_rgba(20,10,30,0.5)]"
      >
        {/* Zoomed in it's wider than the screen, so ask for a file that size. */}
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(orientation: portrait) 180vh, 200vw"
          draggable={false}
          unoptimized={contain && !video}
          className={contain ? "bg-[#141414] object-contain" : "object-cover"}
        />
        {video && <DemoVideo src={video} />}
      </div>
    </motion.div>
  );
});

export default function ZoomStage(props: DiagramProps) {
  const { instant, ratio = RATIO } = props;
  const [zoomed, setZoomed] = useState(false);
  const mouse = useMouse();
  const scroller = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  /** The diagram's widths in px: whole, zoomed by a click or tap, and the closest a pinch goes. */
  const widths = useCallback(() => {
    const el = scroller.current!;
    const { width } = frame.current!.style;
    frame.current!.style.width = "";
    const whole = frame.current!.offsetWidth;
    frame.current!.style.width = width;
    // Fills the height on an upright phone; twice the size where it nearly does already.
    const tall = (el.clientHeight - 2 * CLEAR) * RATIO;
    return { whole, close: Math.max(tall, whole * 2), closest: Math.max(tall * 1.8, whole * 3) };
  }, []);

  /** Resizes the diagram, keeping the spot at (x, y) on screen where it is. */
  const resize = useCallback((width: number, x: number, y: number) => {
    const el = frame.current!;
    const from = el.getBoundingClientRect();
    el.getAnimations().forEach((a) => a.cancel()); // resized again mid-zoom
    el.style.width = `${width}px`;
    const to = el.getBoundingClientRect();
    scroller.current!.scrollLeft += to.left + ((x - from.left) / from.width) * to.width - x;
    scroller.current!.scrollTop += to.top + ((y - from.top) / from.height) * to.height - y;
    return from;
  }, []);

  // Taps on the diagram never close the viewer, so a swipe that ends as a tap can't.
  const dragged = useRef(false);
  const onTap = (e: React.MouseEvent) => {
    if (dragged.current) return e.stopPropagation(); // the end of a drag
    if (!frame.current?.contains(e.target as Node)) return;
    e.stopPropagation();
    const el = frame.current;
    const { whole, close } = widths();
    const from = resize(zoomed ? whole : close, e.clientX, e.clientY);
    setZoomed(!zoomed);
    if (instant) return;
    // Grow or shrink from where the diagram was.
    const to = el.getBoundingClientRect();
    const move = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
    el.animate(
      [
        { transformOrigin: "0 0", transform: move },
        { transformOrigin: "0 0", transform: "none" },
      ],
      ZOOM,
    );
  };

  // Whole goes back to the CSS width.
  useLayoutEffect(() => {
    if (!zoomed) frame.current!.style.width = "";
  }, [zoomed]);

  // The zoomed size is in px, so a new window width (or a turned phone) goes back to whole.
  useEffect(() => {
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return; // a phone's toolbar coming or going
      width = window.innerWidth;
      setZoomed(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // A pressed mouse drags it around.
  const onPointerDown = (e: React.PointerEvent) => {
    dragged.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0 || !zoomed) return;
    const el = scroller.current!;
    const start = { x: e.clientX + el.scrollLeft, y: e.clientY + el.scrollTop };
    const { clientX, clientY } = e;
    const onMove = (m: PointerEvent) => {
      if (!dragged.current && Math.hypot(m.clientX - clientX, m.clientY - clientY) < DRAG_AFTER) return;
      dragged.current = true;
      el.dataset.dragging = "";
      el.scrollTo(start.x - m.clientX, start.y - m.clientY);
    };
    const onUp = () => {
      delete el.dataset.dragging;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  // Two fingers resize it around the point between them. React's handlers can't stop the browser's
  // own pinch, so these are added by hand.
  useEffect(() => {
    const el = scroller.current!;
    let start: { gap: number; width: number } | null = null;
    const read = ({ touches: [a, b] }: TouchEvent) => ({
      gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
    });
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      start = { gap: read(e).gap, width: frame.current!.offsetWidth };
    };
    const onMove = (e: TouchEvent) => {
      if (!start || e.touches.length !== 2) return;
      e.preventDefault();
      const { gap, x, y } = read(e);
      const { whole, closest } = widths();
      resize(Math.min(closest, Math.max(whole, (start.width * gap) / start.gap)), x, y);
    };
    /** Pinched back to about whole: it settles there. */
    const settle = () => {
      const bigger = frame.current!.offsetWidth > widths().whole * 1.05;
      if (!bigger) frame.current!.style.width = "";
      setZoomed(bigger);
    };
    const onEnd = (e: TouchEvent) => {
      if (!start || e.touches.length > 1) return;
      start = null;
      settle();
    };
    // A trackpad pinch arrives as a wheel with ctrl held.
    let settling = 0;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const { whole, closest } = widths();
      const by = Math.exp(-Math.max(-25, Math.min(25, e.deltaY)) / 100);
      const width = Math.min(closest, Math.max(whole, frame.current!.offsetWidth * by));
      if (width > whole) setZoomed(true);
      resize(width, e.clientX, e.clientY);
      window.clearTimeout(settling);
      settling = window.setTimeout(settle, 200);
    };
    // Safari on a Mac sends its own gesture events for a trackpad pinch instead. Phones send them
    // too, alongside the touches above, which already handle it.
    let pinch: number | null = null;
    const onGesture = (e: Event) => {
      const { scale, clientX, clientY } = e as Event & { scale: number; clientX: number; clientY: number };
      e.preventDefault();
      if (start) return;
      if (e.type === "gesturestart") pinch = frame.current!.offsetWidth;
      if (pinch === null) return;
      if (e.type === "gestureend") {
        pinch = null;
        return settle();
      }
      const { whole, closest } = widths();
      const width = Math.min(closest, Math.max(whole, pinch * scale));
      if (width > whole) setZoomed(true);
      resize(width, clientX, clientY);
    };
    const gestures = ["gesturestart", "gesturechange", "gestureend"];
    if (window.matchMedia(MOUSE).matches) gestures.forEach((g) => el.addEventListener(g, onGesture, { passive: false }));
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onStart, { passive: false });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      window.clearTimeout(settling);
      gestures.forEach((g) => el.removeEventListener(g, onGesture));
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [resize, widths]);

  const note = mouse
    ? { whole: "click to zoom", zoomed: "drag to look around, click to zoom out" }
    : { whole: "tap to zoom", zoomed: "swipe to look around, tap to zoom out" };

  return (
    <div
      style={{ "--ratio": ratio } as React.CSSProperties}
      className="absolute inset-0 grid justify-items-center [--whole:min(1200px,100vw-2*var(--margin),85svh*var(--ratio))]"
    >
      {/* Fills the screen, so the diagram's shadow isn't cut off. A click around the diagram closes. */}
      <div
        ref={scroller}
        onClick={onTap}
        onPointerDown={onPointerDown}
        className={`absolute inset-0 grid touch-pan-x touch-pan-y overscroll-contain select-none [scrollbar-width:none] data-dragging:[--cursor:grabbing] ${
          zoomed ? "overflow-auto [--cursor:zoom-out]" : "overflow-hidden [--cursor:zoom-in]"
        }`}
      >
        {/* The padding and the whole diagram (85svh at most) never add up to more than the screen. */}
        <div className="m-auto w-max px-(--margin) py-[min(64px,7.5svh)]">
          <Diagram {...props} frame={frame} />
        </div>
      </div>
      {/* Under the diagram while it's whole (over its edge on a short screen), at the bottom of the
          screen while it's zoomed in. */}
      <p
        className={`pointer-events-none absolute rounded-full border border-ink/45 bg-tint/60 px-3.5 py-1.5 text-[13px] whitespace-nowrap text-ink backdrop-blur-sm ${
          zoomed ? "bottom-[max(16px,env(safe-area-inset-bottom))]" : "top-[min(50%+var(--whole)/var(--ratio)/2+16px,100%-42px)]"
        }`}
      >
        {zoomed ? note.zoomed : note.whole}
      </p>
    </div>
  );
}
