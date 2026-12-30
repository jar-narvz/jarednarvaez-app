import { describe, expect, it } from "vitest";
import { hoverShows, revealAt, type NavReveal } from "./navReveal";

/** The nav after scrolling through these positions, starting at the top of the page. */
const scroll = (...ys: number[]) =>
  ys.reduce<NavReveal>((nav, y) => revealAt(nav, y), { hidden: false, anchor: 0 }).hidden;

describe("revealAt", () => {
  it("shows near the top of the page", () => {
    expect(scroll(40)).toBe(false);
    expect(scroll(500, 60)).toBe(false);
  });

  it("hides on the way down", () => {
    expect(scroll(100, 300)).toBe(true);
  });

  it("ignores a small nudge up, and comes back on a clear scroll up", () => {
    expect(scroll(500, 480)).toBe(true);
    expect(scroll(500, 460)).toBe(false);
  });

  it("adds up a slow scroll up", () => {
    expect(scroll(500, 490, 480, 475)).toBe(true);
    expect(scroll(500, 490, 480, 470, 465)).toBe(false);
  });

  it("measures from the lowest point, not from where it first hid", () => {
    expect(scroll(500, 900, 880)).toBe(true);
    expect(scroll(500, 900, 860)).toBe(false);
  });

  it("stays through jitter once shown", () => {
    expect(scroll(500, 460, 464)).toBe(false);
    expect(scroll(500, 460, 470)).toBe(true);
  });

  it("stays away while held, then needs a fresh scroll up", () => {
    const held = revealAt({ hidden: false, anchor: 900 }, 400, true);
    expect(held.hidden).toBe(true);
    expect(revealAt(held, 390).hidden).toBe(true);
    expect(revealAt(held, 360).hidden).toBe(false);
  });
});

describe("hoverShows", () => {
  it("brings the nav out only near the top edge", () => {
    expect(hoverShows(20, false)).toBe(true);
    expect(hoverShows(70, false)).toBe(false);
  });

  it("keeps it out while the mouse is on the nav's row", () => {
    expect(hoverShows(70, true)).toBe(true);
    expect(hoverShows(120, true)).toBe(false);
  });
});
