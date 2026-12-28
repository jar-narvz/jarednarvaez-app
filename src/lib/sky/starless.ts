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

const elements = new Set<HTMLElement>();
let pageText: readonly HTMLElement[] = [];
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
 * Phones: the page's own text, which visitors' gold stars stay out from behind too (your own star
 * always shows). Separate from keepStarsOut because a star's label sits right on its star, and
 * must not hide it. Replaces the last list; pass [] to clear.
 */
export function setPageText(els: readonly HTMLElement[]) {
  pageText = els;
  changed();
}

/** Calls `listener` when an element starts or stops keeping stars out (so a still sky repaints). */
export function onStarlessChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The elements' boxes on the sky right now (only those on screen). */
function boxesOf(els: Iterable<HTMLElement>, pixel: number): PixelBox[] {
  const boxes: PixelBox[] = [];
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width && r.height && r.bottom > 0 && r.top < window.innerHeight) boxes.push(boxFor(r, pixel));
  }
  return boxes;
}

/** Boxes white stars stay out of (keepStarsOut). */
export const textBoxes = (pixel: number) => boxesOf(elements, pixel);

/** Boxes every star but your own stays out of (setPageText). */
export const pageTextBoxes = (pixel: number) => boxesOf(pageText, pixel);
