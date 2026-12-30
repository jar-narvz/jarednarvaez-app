"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import Monogram from "@/components/Monogram";
import NavShell from "@/components/NavShell";
import { NavLink, PhoneMenu, usePhoneMenu, type NavItem } from "@/components/Nav";
import { MoonIcon, SunIcon } from "@/components/SkyControls";
import { links } from "@/data/links";

// The subpage header (docs/visual-system.md → Subpages → Subpage header and contact block, decided
// 2026-10-30): the home nav's type and placement, with the "jn" mark at left and home · projects ·
// résumé · contact · the light/dark toggle at right. Like the home nav it hides while you scroll down and
// comes back when you scroll up (NavShell). On phones (below 768px, like
// the home nav) the links move into the home nav's full-screen menu behind a "menu" button, since
// five items no longer fit in one row on narrow phones (Jared, 2026-11-08); the toggle stays in
// the row. "contact" scrolls to the page's contact block (#contact).

// projects and résumé on every subpage now that both are pages (Jared, 2026-11-08). Pages go
// through Next's Link (NavLink), so the light/dark choice carries over between them.
const PAGES: NavItem[] = [
  { label: "home", href: "/" },
  { label: "projects", href: "/projects" },
  { label: "résumé", href: links.resume },
];

export default function SubpageHeader({
  dark,
  onFlip,
  contactHref = "#contact",
}: {
  dark: boolean;
  onFlip: () => void;
  /** Where "contact" goes, for a page without its own contact block. */
  contactHref?: string;
}) {
  const items = [...PAGES, { label: "contact", href: contactHref }];
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  usePhoneMenu(open, setOpen);

  return (
    <>
      {/* Stays put while the phone menu is open. */}
      <NavShell hold={open}>
        <div className="flex items-baseline justify-between">
          <Monogram href="/" />
          <div className="pointer-events-auto flex items-center text-[14px] font-medium text-ink/82 [text-shadow:var(--text-shadow)]">
            {/* Desktop: the links in a row. */}
            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex items-center gap-7">
                {items.map((link) => (
                  <li key={link.label}>
                    <NavLink link={link} className="transition-colors hover:text-ink" />
                  </li>
                ))}
              </ul>
            </nav>
            {/* Phones: the links live behind this button, before the toggle. */}
            <button
              type="button"
              className="relative cursor-pointer after:absolute after:-inset-x-2 after:-inset-y-3 md:hidden"
              aria-expanded={open}
              aria-controls="phone-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "close" : "menu"}
            </button>
            {/* The home nav's wider gap before its sky controls. */}
            <LightDarkToggle dark={dark} onFlip={onFlip} reduceMotion={!!reduceMotion} />
          </div>
        </div>
      </NavShell>

      {/* Outside the header, like the home nav's: a fixed menu inside the moving header would be
          pinned to the header instead of the screen. */}
      <AnimatePresence>
        {open && <PhoneMenu links={items} reduceMotion={!!reduceMotion} onPick={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

/**
 * The home nav's light/dark button (SkyControls.tsx → LightDarkButton) in the same style: a moon in
 * light mode, a sun in dark mode; the new icon spins in on a swap (rotate -90° → 0, scale 0.6 → 1,
 * fade; 350ms cubic-bezier(.3,1.4,.5,1); instant under Reduce Motion).
 */
function LightDarkToggle({ dark, onFlip, reduceMotion }: { dark: boolean; onFlip: () => void; reduceMotion: boolean }) {
  const [swapped, setSwapped] = useState(false);
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light" : "Switch to dark"}
      onClick={() => {
        setSwapped(true);
        onFlip();
      }}
      className="relative -m-1 ml-4 grid after:absolute after:-inset-x-1.5 after:-inset-y-2.5 cursor-pointer place-items-center p-1 text-ink/82 [filter:drop-shadow(var(--text-shadow))] hover:text-ink md:ml-8"
    >
      <motion.span
        key={dark ? "sun" : "moon"}
        className="block"
        initial={swapped && !reduceMotion ? { rotate: -90, scale: 0.6, opacity: 0 } : false}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.3, 1.4, 0.5, 1] }}
      >
        {dark ? <SunIcon /> : <MoonIcon />}
      </motion.span>
    </button>
  );
}
