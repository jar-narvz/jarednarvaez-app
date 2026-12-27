"use client";

import { useEffect, useRef, useState } from "react";
import Sparkle from "@/components/Sparkle";
import { isSettled, mergeAmount, mergeReach, spring, tripX, type Moving, type Trip } from "@/lib/hopStar";
import { getNavAway, setNavAway } from "@/lib/navAway";
import { scrollFor, sectionAt, shareAt, stopAt, type StoryLine } from "@/lib/storyLine";
import "./StoryStars.css";

// The star bar across the top of a story page (docs/visual-system.md → Subpages → Project detail
// pages → Star bar; chosen by Jared from mockups, 2026-12-27). A line fills with the accent as you
// scroll, with a star where each section starts, like the experience timeline. One brighter star
// hops from section to section and merges with the star it lands on. Clicking a star or the line
// goes there. The nav steps aside while a star is pointed at or a jump is under way, since the
// stars' names show where its links are (navAway.ts). The position math is in storyLine.ts and the star's movement in hopStar.ts.
//
// Per-frame values are written straight to CSS variables; React only hears about a new section.

type Section = { id: string; text: string; at: number };

/** A jump is over once scrolling has been quiet this long (ms); longer before it has started. */
const JUMP_QUIET = 150;
const JUMP_START = 400;
/** The last few px of the line mean "the very end". */
const END_ZONE = 12;
/** The moving star has landed when it is this close to where it is going (px). */
const LANDED = 2.5;
/** The speed (px/s) at which the moving star is fully stretched. */
const FULL_STRETCH = 900;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The nav comes back after pointing at a star, but not in the middle of a jump. */
const endPeek = () => {
  if (getNavAway() === "peek") setNavAway(null);
};

export default function StoryStars({ articleRef }: { articleRef: React.RefObject<HTMLElement | null> }) {
  const navRef = useRef<HTMLElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState(-1);
  /** The section a jump is heading to; its name shows until the page arrives. */
  const [goingTo, setGoingTo] = useState(-1);
  /** Set by the effect below: goes to a place on the line, 0–1. */
  const goRef = useRef<(share: number) => void>(() => {});
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const article = articleRef.current;
    const nav = navRef.current;
    if (!article || !nav) return;

    let measured = { start: 0, length: 1, stars: [] as number[] };
    let star: Moving | null = null;
    let trip: Trip | null = null;
    let tripTimer = 0;
    let landed = -1;
    let frame = 0;
    let last = 0;

    // The screen's height is read live, since phone browsers change it as their toolbars hide.
    const line = (): StoryLine => ({
      ...measured,
      viewport: window.innerHeight,
      bottom: document.documentElement.scrollHeight - window.innerHeight,
    });

    const measure = () => {
      const heads = [...article.querySelectorAll("h2")];
      if (!heads.length) return;
      const pageY = (y: number) => y + window.scrollY;
      const start = pageY(heads[0].getBoundingClientRect().top);
      const length = Math.max(1, pageY(article.getBoundingClientRect().bottom) - start);
      const next = heads.map((head, i) => {
        head.id ||= `section-${i + 1}`;
        head.tabIndex = -1; // so a jump can move keyboard focus here
        const at = (pageY(head.getBoundingClientRect().top) - start) / length;
        return { id: head.id, text: head.textContent ?? "", at };
      });
      measured = { start, length, stars: next.map((section) => section.at) };
      setSections(next);
    };

    // A quarter turn with a small ring. The star has four points, so it ends looking the same.
    const land = () => {
      iconRef.current?.animate(
        [
          { rotate: "0deg", scale: 1 },
          { rotate: "70deg", scale: 1.55, offset: 0.4 },
          { rotate: "90deg", scale: 1 },
        ],
        { duration: 420, easing: "cubic-bezier(.3,1.4,.5,1)" },
      );
      ringRef.current?.animate(
        [
          { opacity: 0.8, scale: 0.4 },
          { opacity: 0, scale: 1.7 },
        ],
        { duration: 480, easing: "ease-out" },
      );
    };

    const step = (now: number) => {
      frame = 0;
      if (!measured.stars.length) return;
      const still = reducedMotion();
      const at = line();
      const width = nav.clientWidth;
      const y = window.scrollY;
      const share = shareAt(at, y);
      const stars = at.stars.map((s) => s * width);
      const stops = [...stars, width];
      const stop = trip ? trip.stop : stopAt(at, y);
      const target = stops[stop];
      const seconds = last ? (now - last) / 1000 : 1 / 60;

      if (!star || still) {
        star = { x: target, v: 0 };
        landed = stop;
      } else if (trip) {
        const x = tripX(trip, target, y);
        star = { x, v: (x - star.x) / Math.max(0.004, seconds) };
      } else {
        star = spring(star, target, seconds);
      }

      if (stop !== landed && Math.abs(star.x - target) < LANDED) {
        landed = stop;
        land();
      }

      const { x, v } = star;
      const reach = mergeReach(stars);
      nav.querySelectorAll("li").forEach((item, i) => {
        item.style.setProperty("--near", mergeAmount(x, stars[i] ?? -Infinity, reach).toFixed(3));
      });
      nav.style.setProperty("--x", `${x.toFixed(2)}px`);
      nav.style.setProperty("--fill", share.toFixed(4));
      nav.style.setProperty("--speed", Math.min(1, Math.abs(v) / FULL_STRETCH).toFixed(3));
      setActive(sectionAt(at, share));

      if (!still && (trip || !isSettled(star, target))) {
        last = now;
        frame = requestAnimationFrame(step);
      } else {
        last = 0;
      }
    };

    const wake = () => {
      frame ||= requestAnimationFrame(step);
    };
    const endTrip = () => {
      window.clearTimeout(tripTimer);
      setGoingTo(-1);
      if (getNavAway() === "jump") setNavAway(null);
      if (!trip) return;
      // Catch up with the page first, in case a slow device skipped the last frames.
      const stops = [...measured.stars, 1];
      star = { x: tripX(trip, stops[trip.stop] * nav.clientWidth, window.scrollY), v: 0 };
      trip = null;
      wake();
    };
    const endTripAfter = (ms: number) => {
      window.clearTimeout(tripTimer);
      tripTimer = window.setTimeout(endTrip, ms);
    };
    const onScroll = () => {
      if (trip) endTripAfter(JUMP_QUIET);
      wake();
    };

    goRef.current = (share) => {
      const at = line();
      const toY = scrollFor(at, share);
      const still = reducedMotion();
      if (star && Math.abs(toY - window.scrollY) > 2) {
        const stop = share >= 1 ? at.stars.length : Math.max(0, sectionAt(at, share));
        // Under Reduce Motion the page and the star jump at once, so there is no trip to follow.
        if (!still) trip = { stop, fromX: star.x, fromY: window.scrollY, toY };
        setGoingTo(stop);
        setNavAway("jump");
        endTripAfter(JUMP_START);
        wake();
      }
      window.scrollTo({ top: toY, behavior: still ? "auto" : "smooth" });
    };
    wakeRef.current = wake;

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(article);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", wake);
    // Scrolling by hand mid-jump gives the star back to the scroll position.
    window.addEventListener("wheel", endTrip, { passive: true });
    window.addEventListener("touchmove", endTrip, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(tripTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", wake);
      window.removeEventListener("wheel", endTrip);
      window.removeEventListener("touchmove", endTrip);
      setNavAway(null);
    };
  }, [articleRef]);

  // Place everything once new stars are on the page.
  useEffect(() => wakeRef.current(), [sections]);

  return (
    <nav
      ref={navRef}
      aria-label="Sections"
      className="story-stars"
      style={{ visibility: sections.length ? undefined : "hidden" }}
      // Mouse only: a tap goes straight to a jump.
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && getNavAway() === null) setNavAway("peek");
      }}
      onPointerLeave={endPeek}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setNavAway("peek");
      }}
      onBlur={endPeek}
    >
      {/* A mouse extra: the stars are the real links. */}
      <div
        className="hit"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - box.left;
          goRef.current(x > box.width - END_ZONE ? 1 : Math.max(0, x / box.width));
        }}
      />
      <span className="rail" aria-hidden="true" />
      <span className="fill" aria-hidden="true" />
      <ol>
        {sections.map((section, i) => (
          <li key={section.id} className="section" style={{ left: `${section.at * 100}%` }}>
            <a
              href={`#${section.id}`}
              aria-current={i === active ? "true" : undefined}
              data-ahead={i > active || undefined}
              data-going={i === goingTo || undefined}
              onClick={(e) => {
                e.preventDefault();
                goRef.current(section.at);
                document.getElementById(section.id)?.focus({ preventScroll: true });
              }}
            >
              <span className="star">
                <Sparkle className="text-accent" />
              </span>
              <span className="name">{section.text}</span>
            </a>
          </li>
        ))}
      </ol>
      <span className="mover" aria-hidden="true">
        <span ref={ringRef} className="ring" />
        <span className="stretch">
          <span ref={iconRef} className="icon">
            <Sparkle className="text-accent star-glow" />
          </span>
        </span>
      </span>
    </nav>
  );
}
