// Keeping white stars out from behind text. The stars are drawn after the blur as sharp pixels,
// so neither the vignette nor the text shadow softens them, and behind small text a star reads
// as part of a letter. Text that sits on the night sky registers here; each paint the sky turns
// those elements' boxes into sky-pixel boxes and leaves the stars inside them out. Chosen by
// Jared 2026-10-23 over dimming them, which still left faint specks between letters.

/** A box on the low-res sky canvas, in sky pixels; x1 and y1 are exclusive. */
export type PixelBox = { x0: number; y0: number; x1: number; y1: number };

/** Sky pixels of padding around each text box, so a star can't touch a letter's edge. */
const PAD = 1;

/** A screen rectangle (CSS pixels) as the sky-pixel box it covers, with PAD all round. */
export function boxFor(rect: { left: number; top: number; right: number; bottom: number }, pixel: number): PixelBox {
  return {
    x0: Math.floor(rect.left / pixel) - PAD,
    y0: Math.floor(rect.top / pixel) - PAD,
    x1: Math.ceil(rect.right / pixel) + PAD,
    y1: Math.ceil(rect.bottom / pixel) + PAD,
  };
}

/** Whether sky pixel (x, y) is behind text. */
export function isBehindText(x: number, y: number, boxes: readonly PixelBox[]) {
  return boxes.some((b) => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1);
}

/**
 * A piece of the page's text. With `lines` (ranges over its text), only the lines themselves are
 * cleared; without, its whole box is. `within` is the frame a scrolling row is cut off by: only the
 * part inside it is cleared.
 */
export type PageText = {
  el: Pick<HTMLElement, "getBoundingClientRect">;
  within?: Pick<HTMLElement, "getBoundingClientRect">;
  lines?: readonly Pick<Range, "getClientRects">[];
};

const elements = new Set<HTMLElement>();
let pageText: readonly PageText[] = [];
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

/** Keeps stars out from behind `el` until the returned function is called. */
export function keepStarsOut(el: HTMLElement) {
  elements.add(el);
  changed();
  return () => {
    elements.delete(el);
    changed();
  };
}

/**
 * The page's own text, which visitors' gold stars stay out from behind too (your own star
 * always shows). Separate from keepStarsOut because a star's label sits right on its star, and
 * must not hide it. Replaces the last list; pass [] to clear.
 */
export function setPageText(text: readonly PageText[]) {
  pageText = text;
  changed();
}

/** Calls `listener` when an element starts or stops keeping stars out (so a still sky repaints). */
export function onStarlessChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type Rect = Pick<DOMRect, "left" | "top" | "right" | "bottom">;

const onScreen = (r: Rect) => r.right > r.left && r.bottom > r.top && r.bottom > 0 && r.top < window.innerHeight;

const overlap = (a: Rect, b: Rect): Rect => ({
  left: Math.max(a.left, b.left),
  top: Math.max(a.top, b.top),
  right: Math.min(a.right, b.right),
  bottom: Math.min(a.bottom, b.bottom),
});

/** The text's boxes on the sky right now (only those on screen). */
export function boxesOf(text: Iterable<PageText>, pixel: number): PixelBox[] {
  const boxes: PixelBox[] = [];
  for (const { el, lines, within } of text) {
    const box = el.getBoundingClientRect();
    const whole: Rect = within ? overlap(box, within.getBoundingClientRect()) : box;
    if (!onScreen(whole)) continue;
    const rects = lines ? lines.flatMap((line) => [...line.getClientRects()]).filter(onScreen) : [whole];
    for (const r of rects) boxes.push(boxFor(r, pixel));
  }
  return boxes;
}

/** Boxes white stars stay out of (keepStarsOut). */
export const textBoxes = (pixel: number) => boxesOf([...elements].map((el) => ({ el })), pixel);

/** Boxes every star but your own stays out of (setPageText). */
export const pageTextBoxes = (pixel: number) => boxesOf(pageText, pixel);
