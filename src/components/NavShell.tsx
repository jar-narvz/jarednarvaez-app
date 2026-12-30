"use client";

import { useEffect, useRef, useState } from "react";
import { getNavAway, setNavAway, useNavAway } from "@/lib/navAway";
import { hoverShows, revealAt, type NavReveal } from "@/lib/navReveal";
import "./NavShell.css";

// The fixed header both navs sit in (Nav.tsx on home, SubpageHeader.tsx elsewhere). It fades away as
// you scroll down and back in as you scroll up (navReveal.ts), and steps aside for a story's stars
// (navAway.ts). A mouse at the top of the screen brings it out too, without scrolling (Jared,
// 2026-12-30). While it shows over the page, data-nav="over" on the root element tells the sky to
// fade the text behind it (SkyFade.css).

/** Text can be under the nav from here down (px). */
const OVER_PAGE = 24;
/** A mouse just passing through, e.g. on its way to the browser's tabs, doesn't count (ms). */
const HOVER_IN = 80;
const HOVER_OUT = 300;

export default function NavShell({
  hold = false,
  children,
}: {
  /** Keeps it in place, e.g. while the phone menu or the time dial is open. */
  hold?: boolean;
  children: React.ReactNode;
}) {
  const reveal = useRef<NavReveal>({ hidden: false, anchor: 0 });
  const [scrolledAway, setScrolledAway] = useState(false);
  const [overPage, setOverPage] = useState(false);
  const away = useNavAway();
  const [hovered, setHovered] = useState(false);
  const hidden = ((scrolledAway && !hovered) || away !== null) && !hold;
  // After a link is clicked the nav leaves as usual, until the mouse has left the top and come back.
  const followed = useRef(false);

  useEffect(() => {
    reveal.current.anchor = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      reveal.current = revealAt(reveal.current, y, getNavAway() === "jump");
      setScrolledAway(reveal.current.hidden);
      setOverPage(y > OVER_PAGE);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let wanted = false;
    let timer = 0;
    const want = (next: boolean) => {
      if (next === wanted) return;
      wanted = next;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setHovered(next), next ? HOVER_IN : HOVER_OUT);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const atTop = hoverShows(e.clientY, wanted || followed.current);
      if (!atTop) followed.current = false;
      // A story's star line and an open screenshot keep the top of the screen to themselves.
      const taken = (e.target as Element).closest?.(".story-stars, [role=dialog]");
      want(atTop && !followed.current && !taken);
    };
    const onLeave = () => want(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const over = overPage && !hidden;
  useEffect(() => {
    if (!over) return;
    const root = document.documentElement;
    root.dataset.nav = "over";
    return () => {
      delete root.dataset.nav;
    };
  }, [over]);

  return (
    <header
      className="nav-shell pointer-events-none fixed inset-x-0 top-0 z-20 px-(--margin) pt-10"
      data-hidden={hidden || undefined}
      onClick={(e) => {
        if (!(e.target as Element).closest("a")) return;
        followed.current = true;
        setHovered(false);
      }}
      // Keyboard users tabbing into the nav while it's away would focus links they can't see, so it
      // comes back as soon as anything inside it gets focus (step 15).
      onFocus={() => {
        reveal.current = { hidden: false, anchor: window.scrollY };
        setScrolledAway(false);
        setNavAway(null);
      }}
    >
      {children}
    </header>
  );
}
