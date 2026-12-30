"use client";

import { useRef, useState } from "react";
import Collapse from "@/components/Collapse";
import CollapsibleHeader from "@/components/CollapsibleHeader";
import Sparkle from "@/components/Sparkle";
import TagList from "@/components/TagList";
import ToggleButton from "@/components/ToggleButton";
import { experience, type Role } from "@/data/experience";
import { staggerDelay } from "@/lib/stagger";
import { useArrived } from "@/lib/useArrived";

// Experience (docs/visual-system.md → Experience): the newest roles always show, so skimmers see them
// without a click, and the header "+" (or "3 more" under the list) brings out the older ones; again,
// and they go (Jared, 2026-12-30; the whole section was closed before). A vertical timeline whose
// markers are sparkle stars. It appears like stars coming out one by one when you scroll to it (line
// draws down, star i pops at 170 + 180·i ms, row i fades up at 250 + 180·i ms), and so do the older
// roles; they leave in reverse, bottom-up. Each role opens on its own; several can be open at once.
// All motion is CSS transitions; open/closed is React state that changes on click.
// Layout values follow docs/reference/home-mockup.html.

const ROW_STAGGER = { base: 250, step: 180 };
/** Each star pops in this long before its row fades up (170 + 180·i). */
const STAR_LEAD_MS = 80;
/** How many of the newest roles always show. */
const TOP = 3;
/** How long the older roles take to fold away. */
const FOLD_MS = 450;
/** "show less" stays at least this far down the screen (px) as they fold. */
const HOLD_TOP = 200;
const OLDER_ID = "experience-older";

export default function Experience() {
  const { label, heading, roles } = experience;
  const section = useRef<HTMLElement>(null);
  const arrived = useArrived(section);
  const [showAll, setShowAll] = useState(false);
  const [openRoles, setOpenRoles] = useState<ReadonlySet<number>>(new Set());
  const older = roles.length - TOP;

  function toggleAll() {
    // Older roles close as they go.
    if (showAll) setOpenRoles((prev) => new Set([...prev].filter((i) => i < TOP)));
    setShowAll(!showAll);
  }

  /** "show less" folds the list above it, so hold the button on screen instead of letting it slide off. */
  function toggleFromEnd(button: HTMLElement) {
    const folding = showAll;
    toggleAll();
    if (!folding) return;
    const top = Math.min(button.getBoundingClientRect().top, HOLD_TOP);
    const until = performance.now() + FOLD_MS + 150;
    const hold = () => {
      const over = button.getBoundingClientRect().top - top;
      if (over < 0) window.scrollBy({ top: over, behavior: "instant" });
      if (performance.now() < until) requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);
  }

  function toggleRole(i: number) {
    setOpenRoles((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  /** Role `i`, entering `at`th of the `count` that move together. */
  const row = (i: number, shown: boolean, at: number, count: number) => (
    <RoleRow
      key={roles[i].title}
      role={roles[i]}
      index={i}
      sectionOpen={shown}
      delayMs={staggerDelay(at, count, shown, ROW_STAGGER)}
      open={openRoles.has(i)}
      onToggle={() => toggleRole(i)}
    />
  );

  return (
    <section
      ref={section}
      id="experience"
      className="pl-(--content-l) pr-(--content-r) py-(--collapsible-py) [text-shadow:var(--text-shadow)]"
    >
      <CollapsibleHeader
        label={label}
        heading={heading}
        open={showAll}
        controls={OLDER_ID}
        controlLabel="older roles"
        onToggle={toggleAll}
      />

      <div className="relative mt-5.5 max-w-[calc(var(--block-w)-80px)] pl-6">
        {/* Timeline rail: runs star to star (22px in from each end, as in the mockup; chosen
            over the spec's 10px on 2026-10-16) and draws down over 700ms. */}
        <span
          aria-hidden="true"
          className={`absolute top-5.5 bottom-5.5 left-1.25 w-px origin-top bg-ink/30 transition-transform duration-700 ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none ${
            arrived ? "scale-y-100" : "scale-y-0"
          }`}
        />
        <ol>{roles.slice(0, TOP).map((_, i) => row(i, arrived, i, TOP))}</ol>
        {/* Collapse clips at its edge, so it starts at the rail to leave the stars whole. */}
        <div className="-ml-6">
          <Collapse open={showAll} id={OLDER_ID} durationMs={FOLD_MS}>
            <ol className="pl-6">{roles.slice(TOP).map((_, i) => row(TOP + i, showAll, i, older))}</ol>
          </Collapse>
        </div>
      </div>

      {/* The header's "+" again, where the list ends, so it's clear there are more. */}
      <button
        type="button"
        aria-expanded={showAll}
        aria-controls={OLDER_ID}
        onClick={(e) => toggleFromEnd(e.currentTarget)}
        style={{ transitionDelay: `${arrived ? ROW_STAGGER.base + TOP * ROW_STAGGER.step : 0}ms` }}
        className={`relative mt-2.5 mb-1 ml-6 cursor-pointer border-b border-underline pb-px text-[15px] font-medium text-accent transition-opacity duration-400 ease-[ease] after:absolute after:-inset-x-2 after:-inset-y-2.5 motion-reduce:transition-none ${
          arrived ? "opacity-100" : "opacity-0"
        }`}
      >
        {showAll ? "show less" : `${older} more`}
      </button>
    </section>
  );
}

function RoleRow({
  role,
  index,
  sectionOpen,
  delayMs,
  open,
  onToggle,
}: {
  role: Role;
  index: number;
  sectionOpen: boolean;
  delayMs: number;
  open: boolean;
  onToggle: () => void;
}) {
  const detailsId = `experience-role-${index}`;
  const starDelayMs = sectionOpen ? delayMs - STAR_LEAD_MS : delayMs;

  // Star: accent fill. Current twinkles; past roles sit at 55%; an open role is full and glows
  // (the star-glow utility in globals.css).
  const starState = open
    ? "opacity-100 star-glow"
    : role.current
      ? ""
      : "opacity-55";

  return (
    <li
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`relative py-2.5 transition-[opacity,translate] duration-450 ease-[ease] motion-reduce:transition-none ${
        sectionOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      {/* Marker, centered on the rail and aligned with line 1. Pops in with overshoot. */}
      <span
        aria-hidden="true"
        style={{ transitionDelay: `${starDelayMs}ms` }}
        className={`absolute top-4.25 -left-6 size-3 transition-transform duration-500 ease-[cubic-bezier(.3,1.6,.5,1)] motion-reduce:transition-none ${
          sectionOpen ? "scale-100" : "scale-0"
        }`}
      >
        <Sparkle
          twinkle={role.current}
          className={`text-accent transition-[opacity,filter] duration-300 motion-reduce:transition-none ${starState}`}
        />
      </span>

      {/* The whole row toggles on click (a mouse convenience); the button is the real control,
          and its click bubbles up to here. */}
      <div onClick={onToggle} className="flex cursor-pointer items-start justify-between gap-3">
        <div>
          {/* Always at least two lines tall (Jared, 2026-10-17), so one-line titles keep the same
              rhythm as the long ones that wrap. */}
          <p className="min-h-[2lh] text-[17px] font-medium">
            {role.title} <span className="text-accent">@ {role.org}</span>
          </p>
          {/* Tabular numerals on the dates only: in Schibsted they also widen the comma, which
              reads as "Berkeley , CA" in the location. */}
          <p className="mt-0.5 text-[14px] tracking-[0.02em] text-ink/75 portrait:text-ink day:text-ink">
            <span className="tabular-nums">
              {role.start} – {role.end ?? "Present"}
            </span>{" "}
            · {role.location}
          </p>
        </div>
        <ToggleButton open={open} controls={detailsId} label={`details for ${role.title}`} />
      </div>

      <Collapse open={open} id={detailsId} durationMs={400}>
        {/* Bullets, then the role's tech tags (none for non-technical roles). */}
        <div
          className={`mt-2 mb-0.5 transition-[opacity,translate] delay-100 duration-300 ease-[ease] motion-reduce:transition-none ${
            open ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
          }`}
        >
          {/* Bullets at full ink, so they stay readable over the sunset (Jared, 2026-12-29;
              they were in the dates' grey before). */}
          <ul className="list-disc space-y-2 pl-4.5 text-[15px] leading-[1.6]">
            {role.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          {role.tags && <TagList tags={role.tags} className="mt-2.5" />}
        </div>
      </Collapse>
    </li>
  );
}
