import { useEffect, useState } from "react";

/**
 * False until the element first scrolls into view, then true for good. A section that starts open
 * uses it to play its opening animation when you reach it, instead of off screen.
 */
export function useArrived(ref: React.RefObject<HTMLElement | null>) {
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (arrived || !ref.current) return;
    // Once its top is a fifth of the way up the screen, or anywhere above that (a jump past it).
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setArrived(true), {
      rootMargin: "100000px 0px -20% 0px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, arrived]);
  return arrived;
}
