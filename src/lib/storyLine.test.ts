import { describe, expect, it } from "vitest";
import { scrollFor, sectionAt, shareAt, stopAt, type StoryLine } from "./storyLine";

// A 4000px story starting at y 1000, on a 1000px screen (reading line at 300px), with 1000px of
// contact block below it.
const line: StoryLine = {
  start: 1000,
  length: 4000,
  stars: [0, 0.25, 0.5, 0.9],
  viewport: 1000,
  bottom: 5000,
};

describe("shareAt", () => {
  it("is 0 at the top of the page and until the first heading reaches the reading line", () => {
    expect(shareAt(line, 0)).toBe(0);
    expect(shareAt(line, 700)).toBe(0);
  });

  it("puts each star where its heading reaches the reading line", () => {
    expect(shareAt(line, 700 + 1000)).toBeCloseTo(0.25);
    expect(shareAt(line, 700 + 2000)).toBeCloseTo(0.5);
    expect(shareAt(line, 700 + 3600)).toBeCloseTo(0.9);
  });

  it("only fills up at the very bottom of the page, not at the story's end", () => {
    expect(shareAt(line, 4700)).toBeLessThan(1);
    expect(shareAt(line, 5000)).toBe(1);
  });

  it("never goes backwards as the page scrolls down", () => {
    let last = 0;
    for (let y = 0; y <= 5000; y += 10) {
      expect(shareAt(line, y)).toBeGreaterThanOrEqual(last);
      last = shareAt(line, y);
    }
  });
});

describe("scrollFor", () => {
  it("lands in the section that was clicked", () => {
    line.stars.forEach((star, i) => {
      expect(sectionAt(line, shareAt(line, scrollFor(line, star)))).toBe(i);
    });
  });

  it("goes to the bottom of the page from the end of the line", () => {
    expect(scrollFor(line, 1)).toBe(5000);
  });

  it("stays on the page when the last sections can't reach the reading line", () => {
    const short = { ...line, bottom: 3000 };
    expect(scrollFor(short, 0.9)).toBe(3000);
    expect(shareAt(short, 3000)).toBe(1);
  });
});

describe("stopAt", () => {
  it("waits on the first star before the story starts", () => {
    expect(stopAt(line, 0)).toBe(0);
  });

  it("stays on the last star until the very bottom, then moves to the end", () => {
    expect(stopAt(line, 4900)).toBe(3);
    expect(stopAt(line, 4995)).toBe(4);
  });
});
