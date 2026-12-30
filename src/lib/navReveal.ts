// When the nav shows and hides as the page scrolls (docs/visual-system.md → Nav). It hides as you
// scroll down and comes back as you scroll up, but only once you clearly mean to: a tiny nudge
// doesn't bring it out.

/** Always shown this close to the top (px). */
const NEAR_TOP = 80;
/** How far (px) to scroll up before it comes back, and down before it goes. */
const SHOW_AFTER = 30;
const HIDE_AFTER = 6;

/** `anchor` is where scrolling last turned: the lowest point while hidden, the highest while shown. */
export type NavReveal = { hidden: boolean; anchor: number };

/** The nav after the page scrolls to `y`. `held` keeps it away, e.g. while a star jump scrolls. */
export function revealAt({ hidden, anchor }: NavReveal, y: number, held = false): NavReveal {
  if (held) return { hidden: true, anchor: y };
  if (y < NEAR_TOP) return { hidden: false, anchor: y };
  if (hidden) {
    const lowest = Math.max(anchor, y);
    return lowest - y > SHOW_AFTER ? { hidden: false, anchor: y } : { hidden, anchor: lowest };
  }
  const highest = Math.min(anchor, y);
  return y - highest > HIDE_AFTER ? { hidden: true, anchor: y } : { hidden, anchor: highest };
}

/** A mouse this close to the top (px) brings the nav out, and past the nav's own row it goes again. */
const HOVER_SHOW = 48;
const HOVER_KEEP = 100;

/** Whether a mouse at height `y` holds the nav out, given whether it already does. */
export function hoverShows(y: number, showing: boolean) {
  return y < (showing ? HOVER_KEEP : HOVER_SHOW);
}
