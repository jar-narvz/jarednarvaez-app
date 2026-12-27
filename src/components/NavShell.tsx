"use client";

import { useEffect, useRef, useState } from "react";
import { getNavAway, setNavAway, useNavAway } from "@/lib/navAway";
import { revealAt, type NavReveal } from "@/lib/navReveal";
import "./NavShell.css";

// The fixed header both navs sit in (Nav.tsx on home, SubpageHeader.tsx elsewhere). It fades away as
// you scroll down and back in as you scroll up (navReveal.ts), and steps aside for a story's stars
// (navAway.ts). While it shows over the page, data-nav="over" on the root element tells the sky to
// fade the text behind it (SkyFade.css).

/** Text can be under the nav from here down (px). */
const OVER_PAGE = 24;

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
  const hidden = (scrolledAway || away !== null) && !hold;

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
