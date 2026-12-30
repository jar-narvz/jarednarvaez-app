import { afterEach, describe, expect, it, vi } from "vitest";
import { boxesOf, boxFor, isBehindText } from "./starless";

describe("boxFor", () => {
  it("covers every sky pixel the text touches, plus one pixel of padding", () => {
    // 98–302 × 230–431 CSS px at 4px squares: pixels 24–75 × 57–107, padded to 23–77 × 56–109.
    expect(boxFor({ left: 98, top: 230, right: 302, bottom: 431 }, 4)).toEqual({ x0: 23, y0: 56, x1: 77, y1: 109 });
  });
});

describe("isBehindText", () => {
  const box = { x0: 10, y0: 10, x1: 20, y1: 15 };

  it("is true inside a text box", () => {
    expect(isBehindText(10, 10, [box])).toBe(true);
    expect(isBehindText(19, 14, [box])).toBe(true);
  });

  it("is false outside every box, and with no boxes", () => {
    expect(isBehindText(20, 12, [box])).toBe(false);
    expect(isBehindText(12, 9, [box])).toBe(false);
    expect(isBehindText(12, 12, [])).toBe(false);
  });
});

describe("boxesOf", () => {
  const rect = (left: number, top: number, right: number, bottom: number) =>
    ({ left, top, right, bottom, width: right - left, height: bottom - top }) as DOMRect;
  const el = (r: DOMRect) => ({ getBoundingClientRect: () => r });
  const line = (...rects: DOMRect[]) => ({ getClientRects: () => rects as unknown as DOMRectList });

  afterEach(() => vi.unstubAllGlobals());

  it("clears the whole box, or only the lines when they're given", () => {
    vi.stubGlobal("window", { innerHeight: 800 });
    const wide = rect(200, 100, 1200, 140);
    const words = rect(200, 100, 400, 120);
    expect(boxesOf([{ el: el(wide) }], 4)).toEqual([boxFor(wide, 4)]);
    expect(boxesOf([{ el: el(wide), lines: [line(words)] }], 4)).toEqual([boxFor(words, 4)]);
  });

  it("skips text and lines that are off screen", () => {
    vi.stubGlobal("window", { innerHeight: 800 });
    const seen = rect(0, 780, 100, 800);
    const below = rect(0, 810, 100, 830);
    expect(boxesOf([{ el: el(below) }], 4)).toEqual([]);
    expect(boxesOf([{ el: el(rect(0, 780, 100, 830)), lines: [line(seen, below)] }], 4)).toEqual([boxFor(seen, 4)]);
  });

  it("clears only the part of a scrolling row that shows inside its frame", () => {
    vi.stubGlobal("window", { innerHeight: 800 });
    const row = rect(-900, 100, 2700, 140);
    const frame = rect(200, 100, 1200, 200);
    expect(boxesOf([{ el: el(row), within: el(frame) }], 4)).toEqual([boxFor(rect(200, 100, 1200, 140), 4)]);
    expect(boxesOf([{ el: el(rect(1300, 100, 2700, 140)), within: el(frame) }], 4)).toEqual([]);
  });
});
