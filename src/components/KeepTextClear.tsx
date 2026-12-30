"use client";

import { useEffect } from "react";
import { setPageText, type PageText } from "@/lib/sky/starless";

// No stars behind the home page's text, where they read as specks on the letters ("calmest", Jared,
// 2026-12-28; every screen since 2026-12-30). Portrait screens clear each text's whole box. Wider
// ones clear only its lines: their boxes run far past the words, so clearing those would leave
// empty bands and hide visitors' stars in open sky. Renders nothing.

// The scrolling tech stack rows are cleared as whole rows, not pill by pill.
// `section > button` is experience's "3 more" link.
const TEXT = "main :is(h1, h2, h3, p, dt, dd, li, section > button, [data-marquee])";

/** A range over each piece of text inside `el`, for the boxes of its lines. */
function linesIn(el: HTMLElement) {
  const lines: Range[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue;
    const range = document.createRange();
    // Around the text node, not its contents: that range empties when the text changes ("copy" → "copied").
    range.selectNode(walker.currentNode);
    lines.push(range);
  }
  return lines;
}

export default function KeepTextClear() {
  useEffect(() => {
    const portrait = window.matchMedia("(orientation: portrait)");
    const update = () => {
      const all = [...document.querySelectorAll<HTMLElement>(TEXT)];
      // Closed sections are inert but their text still has boxes, so they don't count.
      const shown = all.filter((el) => !el.closest("[inert]") && !el.parentElement?.closest("[data-marquee]"));
      setPageText(
        shown.flatMap((el): PageText[] => {
          if (portrait.matches) return [{ el }];
          // A row runs far past the frame it scrolls in, so only the part that shows counts.
          if (el.matches("[data-marquee]")) return [{ el, within: el.parentElement ?? undefined }];
          // Text inside a list item is counted once, by the innermost match.
          const own = linesIn(el).filter((line) => (line.startContainer as Element).closest(TEXT) === el);
          return own.length ? [{ el, lines: own }] : [];
        }),
      );
    };
    update();
    // Opening or closing a section flips `inert`.
    const observer = new MutationObserver(update);
    const main = document.querySelector("main");
    if (main) observer.observe(main, { subtree: true, attributeFilter: ["inert"] });
    portrait.addEventListener("change", update);
    return () => {
      observer.disconnect();
      portrait.removeEventListener("change", update);
      setPageText([]);
    };
  }, []);

  return null;
}
