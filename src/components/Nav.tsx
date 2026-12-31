"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Monogram from "@/components/Monogram";
import NavShell from "@/components/NavShell";
import SkyControls, { shiftTransition } from "@/components/SkyControls";
import { links } from "@/data/links";

// The site nav: top-right, quiet (docs/visual-system.md → Hero layout: 14px, weight 500,
// cream at ~82%). Links in page order, lowercase, then the sky controls (SkyControls: light/dark,
// mini dial, "sunset" pill), which stay visible on phones too. The "jn" mark sits at top left in
// the same row, on the nav's text baseline, and scrolls back to the top (added 2026-10-30).
// "projects" is the one link that leaves the page: it goes to /projects (decided 2026-10-30).
//
// Chosen on /lab (step 6, 2026-10-11): it hides while you scroll down and comes back when you
// scroll up (NavShell), so the controls stay reachable without covering text; on phones the links open
// in a full-screen menu.

export type NavItem = { label: string; href: string };

const LINKS: NavItem[] = [
  { label: "about", href: "#about" },
  { label: "experience", href: "#experience" },
  { label: "projects", href: "/projects" },
  { label: "résumé", href: links.resume },
  { label: "contact", href: "#contact" },
];

/**
 * One nav link. Pages on the site ("/", /projects, /resume) go through Next's Link, so the page
 * doesn't reload and the sky mode (kept in memory) carries over to their light/dark. Section links
 * are plain in-page anchors. Shared with the subpage header.
 */
export function NavLink({ link, className, onClick }: { link: NavItem; className?: string; onClick?: () => void }) {
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className} onClick={onClick}>
        {link.label}
      </Link>
    );
  }
  return (
    <a href={link.href} className={className} onClick={onClick}>
      {link.label}
    </a>
  );
}

// The plum text shadow (shared with the hero in globals.css), so the nav stays readable
// when it sits over dusk and night.
const SHADOW = "[text-shadow:var(--text-shadow)]";

export default function Nav() {
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [dialOpen, setDialOpen] = useState(false);

  usePhoneMenu(open, setOpen);

  return (
    <>
      {/* Stays put while the phone menu or the time dial is open. */}
      <NavShell hold={open || dialOpen}>
        {/* One layout group, so the links re-measure and glide too when the sky controls change. */}
        <LayoutGroup>
          <div className="flex items-baseline justify-between">
            {/* Closes the phone menu too, so the page can scroll back up. */}
            <Monogram href="#" onClick={() => setOpen(false)} />
            <div className="flex items-center">
              <motion.nav
                aria-label="Main"
                // Glides with the sky controls when the "sunset" pill comes or goes.
                layout="position"
                transition={shiftTransition(!!reduceMotion)}
                // Hidden on phones (its links live in the menu), so the row's baseline comes from
                // the "menu" button and the mark lines up with it.
                className={`pointer-events-auto hidden text-[14px] font-medium text-ink/82 day:text-ink md:block ${SHADOW}`}
              >
                {/* Desktop: the five links in a row. */}
                <ul className="flex items-center gap-7">
                  {LINKS.map((link) => (
                    <li key={link.label}>
                      <NavLink link={link} className="transition-colors hover:text-ink" />
                    </li>
                  ))}
                </ul>
              </motion.nav>

              <div className={`pointer-events-auto flex items-center gap-3 text-[14px] font-medium text-ink/82 day:text-ink md:ml-8 ${SHADOW}`}>
                {/* Phones: the links live behind this button, before the sky controls. */}
                <motion.button
                  type="button"
                  layout="position"
                  transition={shiftTransition(!!reduceMotion)}
                  // The invisible border around it is a bigger tap target.
                  className="relative mr-1 cursor-pointer after:absolute after:-inset-x-2 after:-inset-y-3 md:hidden"
                  aria-expanded={open}
                  aria-controls="phone-menu"
                  onClick={() => setOpen((o) => !o)}
                >
                  {open ? "close" : "menu"}
                </motion.button>
                <SkyControls dialOpen={dialOpen} onDialOpenChange={setDialOpen} />
              </div>
            </div>
          </div>
        </LayoutGroup>
      </NavShell>

      {/* Outside the header on purpose: the header moves with a transform, and a fixed element
          inside a transformed parent would be pinned to the header instead of the screen. It sits
          under the header (z-10 vs z-20) so the "close" button stays on top. */}
      <AnimatePresence>
        {open && <PhoneMenu links={LINKS} reduceMotion={!!reduceMotion} onPick={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

/**
 * While a phone menu is open: Escape closes it (and goes back to its button), and the page can't
 * scroll or take focus underneath. It also
 * closes if the screen widens to the desktop nav (e.g. a phone turned sideways), since the "close"
 * button disappears at that width. Shared with the subpage header.
 */
export function usePhoneMenu(open: boolean, setOpen: (open: boolean) => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      document.querySelector<HTMLElement>('[aria-controls="phone-menu"]')?.focus();
    };
    const page = document.querySelectorAll<HTMLElement>("main, footer");
    page.forEach((el) => (el.inert = true));
    const desktop = window.matchMedia("(min-width: 768px)");
    const onWiden = () => desktop.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWiden);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWiden);
      document.body.style.overflow = "";
      page.forEach((el) => (el.inert = false));
    };
  }, [open, setOpen]);
}

// Phone menu timings (Motion inventory): the backdrop fades in over 250ms and out over 200ms;
// each link rises 10px and fades in, one after another. The links run a little slower than the
// inventory's 350ms / 60 + 40·i ms, at Jared's request after testing on his phone (2026-10-16).
const MENU_OPEN_S = 0.25;
const MENU_CLOSE_S = 0.2;
const LINK_S = 0.45;
const linkDelay = (i: number) => (80 + 60 * i) / 1000;
const CSS_EASE = [0.25, 0.1, 0.25, 1] as const; // CSS `ease`, as in the mockup

// Phones: big links stacked on the left over a darkened, blurred sky. Shared with the subpage
// header, which passes its own links. Its tint and text glow are the page's own, unless a subpage's
// palette sets a menu color (--menu-tint and --menu-glow, SubpageSky.tsx).
export function PhoneMenu({ links, reduceMotion, onPick }: { links: NavItem[]; reduceMotion: boolean; onPick: () => void }) {
  // Reduce Motion: the menu and its links appear and disappear instantly.
  const instant = { duration: 0 };
  return (
    <motion.div
      id="phone-menu"
      className="fixed inset-0 z-10 bg-(--menu-tint,var(--tint))/60 px-(--margin) pt-32 backdrop-blur-md md:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: reduceMotion ? instant : { duration: MENU_OPEN_S, ease: "easeOut" } }}
      exit={{ opacity: 0, transition: reduceMotion ? instant : { duration: MENU_CLOSE_S, ease: "easeOut" } }}
    >
      <ul className="flex flex-col gap-5 font-serif text-[36px] leading-none text-ink [text-shadow:var(--menu-glow,var(--text-shadow))]">
        {links.map((link, i) => (
          <motion.li
            key={link.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? instant : { duration: LINK_S, ease: CSS_EASE, delay: linkDelay(i) }}
          >
            <NavLink link={link} onClick={onPick} />
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
