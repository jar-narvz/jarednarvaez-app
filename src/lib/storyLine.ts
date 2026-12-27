// The star bar's position math (docs/visual-system.md → Subpages → Project detail pages → Star bar).
// The bar is a line from 0 (the story's first heading) to 1 (the bottom of the page). Stars sit where
// their section starts. Up to the last star the line follows the story; past it, it stretches so that
// the end of the line is the very bottom of the page.

/** A section counts as reached when its heading is this far down the screen. */
export const READ_LINE = 0.3;
/** This close to the bottom of the page (px) counts as the very end. */
const BOTTOM_SLACK = 8;
/** A jump goes this far (px) past a heading's mark, so rounding can't leave it one section short. */
const JUMP_PAST = 4;

export type StoryLine = {
  /** Page y of the first heading, and the distance from there to the story's end. */
  start: number;
  length: number;
  /** Each section's place on the line, 0–1, in order. */
  stars: number[];
  viewport: number;
  /** The largest scrollY the page allows. */
  bottom: number;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const lastStar = (line: StoryLine) => line.stars[line.stars.length - 1] ?? 0;
/** The scroll position where the heading at `share` reaches the reading line. */
const scrollToRead = (line: StoryLine, share: number) =>
  line.start + share * line.length - line.viewport * READ_LINE;

export const isAtEnd = (line: StoryLine, y: number) => line.bottom - y < BOTTOM_SLACK;

/** How far along the line a scroll position is, 0–1. */
export function shareAt(line: StoryLine, y: number): number {
  if (isAtEnd(line, y)) return 1;
  const last = lastStar(line);
  const share = (y - scrollToRead(line, 0)) / line.length;
  if (share <= last) return Math.max(0, share);
  const lastY = scrollToRead(line, last);
  return clamp(last + (1 - last) * ((y - lastY) / Math.max(1, line.bottom - lastY)), 0, 1);
}

/** The scroll position that a click at `share` goes to: the reverse of shareAt. */
export function scrollFor(line: StoryLine, share: number): number {
  const last = lastStar(line);
  const lastY = scrollToRead(line, last);
  const y =
    share > last
      ? lastY + ((share - last) / (1 - last)) * (line.bottom - lastY)
      : scrollToRead(line, share) + JUMP_PAST;
  return clamp(y, 0, Math.max(0, line.bottom));
}

/** The last section reached at `share`; -1 before the first. */
export function sectionAt(line: StoryLine, share: number): number {
  return line.stars.findLastIndex((star) => share >= star - 0.002);
}

/** Where the moving star rests: a section's index, or stars.length for the end of the line. */
export function stopAt(line: StoryLine, y: number): number {
  return isAtEnd(line, y) ? line.stars.length : Math.max(0, sectionAt(line, shareAt(line, y)));
}
