"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import ZoomStage from "@/components/ZoomStage";
import "./ClickCues.css";

// Click a project screenshot to see it large (Jared, 2026-10-17, option 1 "zoom"): the screenshot
// grows out of its thumbnail (400ms, cubic-bezier(.2,.8,.2,1)) over the phone menu's material (plum
// #2A1630 at 60% with blur, fading in over 300ms), and shrinks back on close. Closes on the ×
// button, a click outside the image, or Esc. Reduce Motion: opens and closes instantly. Once
// open, it can be zoomed into (ZoomStage.tsx).

const ZOOM = { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] } as const;
const INSTANT = { duration: 0 } as const;

/** true only in the browser, and false while hydrating, so the portal never renders on the server. */
const noop = () => () => {};
const useIsClient = () => useSyncExternalStore(noop, () => true, () => false);

export default function ScreenshotViewer({
  src,
  video,
  alt,
  className = "",
  contain = false,
  ratio,
  expandMark = false,
  children,
}: {
  src: string;
  /** A clip to play over `src`, its still. */
  video?: string;
  alt: string;
  /** Classes for the thumbnail button (its size and shape). */
  className?: string;
  /** Letterbox the image in the 16:10 frame instead of cropping it (a demo that isn't 16:10). */
  contain?: boolean;
  /** The frame's width over its height, matching the thumbnail's (16:10 by default). */
  ratio?: number;
  /** Show a corner mark that it opens large: for a card, where clicking anywhere else goes to the
   *  project (Jared, 2027-01-02). */
  expandMark?: boolean;
  /** The thumbnail. */
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const layoutId = useId();
  const reduceMotion = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const motionFor = reduceMotion ? INSTANT : ZOOM;

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden"; // no page scroll behind the viewer
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      // The × is the only control inside, so Tab stays on it.
      if (e.key === "Tab") {
        e.preventDefault();
        closeButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const opener = trigger.current;
    return () => {
      root.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View larger: ${alt}`}
        className={`relative block cursor-zoom-in ${className}`}
      >
        {/* While open, the large copy stands in for the thumbnail, so hide this one. */}
        <motion.div layoutId={layoutId} transition={motionFor} style={{ opacity: open ? 0 : 1 }}>
          {children}
        </motion.div>
        {expandMark && (
          <span aria-hidden="true" className="expand-mark">
            <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7.5 1H11v3.5M4.5 11H1V7.5M11 1 7 5M1 11l4-4" />
            </svg>
          </span>
        )}
      </button>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="viewer"
                role="dialog"
                aria-modal="true"
                aria-label={alt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduceMotion ? INSTANT : { duration: 0.3, ease: "easeOut" }}
                // A drag that ends over the × clicks the dialog itself, which isn't a click to close.
                onClick={(e) => e.target !== e.currentTarget && setOpen(false)}
                className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center bg-[#2A1630]/60 px-(--margin) backdrop-blur-md"
              >
                <ZoomStage src={src} video={video} alt={alt} contain={contain} ratio={ratio} layoutId={layoutId} instant={!!reduceMotion} />

                <button
                  ref={closeButton}
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-6 right-(--margin) grid size-9 cursor-pointer place-items-center rounded-full border border-ink/45 bg-tint/34 text-ink transition-colors hover:border-accent hover:bg-tint/60 hover:text-accent"
                >
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.3" fill="none" />
                  </svg>
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
