"use client";

import { useEffect } from "react";
import { setPageText } from "@/lib/sky/starless";

// Phones only: no stars behind the home page's text, where they read as specks on the letters
// ("calmest", Jared, 2026-12-28). On desktop the text has a calm side of its own. Portrait matches
// when Sky.tsx draws the tall coast. Renders nothing.

// The scrolling tech stack rows are cleared as whole rows, not pill by pill.
const TEXT = "main :is(h1, h2, h3, p, dt, dd, li, [data-marquee])";

export default function KeepTextClear() {
  useEffect(() => {
    const portrait = window.matchMedia("(orientation: portrait)");
    const update = () => {
      const all = portrait.matches ? [...document.querySelectorAll<HTMLElement>(TEXT)] : [];
      // Closed sections are inert but their text still has boxes, so they don't count.
      setPageText(all.filter((el) => !el.closest("[inert]") && !el.parentElement?.closest("[data-marquee]")));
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
