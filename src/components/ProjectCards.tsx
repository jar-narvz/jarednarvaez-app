"use client";

import Image from "next/image";
import Link from "next/link";
import { useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isLinkedStory } from "@/lib/story";
import { useReduceMotion } from "@/lib/useReduceMotion";
import DemoImage from "@/components/DemoImage";
import ScreenshotViewer from "@/components/ScreenshotViewer";
import TagList from "@/components/TagList";
import UnderlineLink from "@/components/UnderlineLink";
import { PROJECT_BLURS } from "@/data/projectBlurs";
import { cardMeta, SITE_LINK_LABEL, type Project } from "@/data/projects";
import { GithubIcon } from "@/icons/lineIcons";
import "./ClickCues.css";
import "./ProjectCards.css";

// /projects cards (docs/visual-system.md → Subpages → /projects cards, decided 2026-10-30): a grid,
// 3 columns on desktop, 2 on tablets, 1 on phones. Each card is the home projects cell's material
// with the screenshot on top, then title, class · term, summary, tags and links. As a card scrolls
// into view (once) it fades up (opacity 0 → 1, translateY 8px → 0, 450ms ease) after 150 + 160·c ms,
// c being its column among the columns showing, and 200ms later its screenshot comes into focus
// (blur(5px) brightness(1.15) → none, 800ms ease). Reduce Motion: shown at once, sharp. Screenshots
// open large on click, like the home page's. A card that opens a story lights and lifts on hover
// (ClickCues.css).
//
// The cards at the top of the page don't fade up (Jared, 2027-01-01, lab option B+): hidden until
// JavaScript ran, they took about 4 seconds to show on a slow phone. They're in the page from the
// start, their text readable at once, with a tiny blurred copy in each picture's place; the picture
// comes into focus as soon as it arrives (ProjectCards.css).

const FADE = { base: 150, step: 160 };
const FOCUS_LAG_MS = 200;

// [screenshot] placeholder gradients, the same three as the home page's (Projects.tsx).
const PLACEHOLDER_GRADIENTS = [
  "linear-gradient(135deg,#5E3A66,#A4527A)",
  "linear-gradient(135deg,#2E2A56,#E8846A)",
  "linear-gradient(135deg,#A4527A,#F7C27E)",
];

// The grid's breakpoints (Tailwind's sm and lg), for the stagger.
const SM = "(min-width: 640px)";
const LG = "(min-width: 1024px)";

// Runs while the HTML is being read, before React: marks each top card's picture when it loads (or
// fails, so it never stays blurred), which starts its focus pull in ProjectCards.css, then marks it
// done. This is the pattern in Next's "preventing flash before hydration" guide. On a visit through
// a link React is already running, and usePictureLoaded does the job instead.
const MARK_LOADED = `(function(){
function box(e){return e.target.closest&&e.target.closest("[data-top]")}
function loaded(e){var b=box(e);if(b&&!b.hasAttribute("data-in"))b.setAttribute("data-in","")}
document.addEventListener("load",loaded,true);
document.addEventListener("error",loaded,true);
document.addEventListener("animationend",function(e){if(e.animationName==="card-focus"){var b=box(e);if(b)b.setAttribute("data-in","done")}})
})()`;

/** A script for full page loads only; React warns about a live one it renders in the browser. */
function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** True once the picture inside has loaded or failed, or if there isn't one. */
function usePictureLoaded(ref: React.RefObject<HTMLElement | null>) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const done = () => setLoaded(true);
    // It may have arrived before this code did.
    const img = box.querySelector("img");
    const frame = !img || img.complete ? requestAnimationFrame(done) : 0;
    // load and error don't bubble, so catch them on the way down.
    box.addEventListener("load", done, true);
    box.addEventListener("error", done, true);
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("load", done, true);
      box.removeEventListener("error", done, true);
    };
  }, [ref]);
  return loaded;
}

/** How many columns the grid shows right now. 1 on the server; the cards are hidden until in view anyway. */
function useColumns() {
  return useSyncExternalStore(
    (onChange) => {
      const queries = [SM, LG].map((q) => window.matchMedia(q));
      queries.forEach((q) => q.addEventListener("change", onChange));
      return () => queries.forEach((q) => q.removeEventListener("change", onChange));
    },
    () => (window.matchMedia(LG).matches ? 3 : window.matchMedia(SM).matches ? 2 : 1),
    () => 1,
  );
}

/** `topOfPage`: this is the page's first group, so its first row shows before any scrolling. */
export default function ProjectCards({ projects, topOfPage = false }: { projects: Project[]; topOfPage?: boolean }) {
  const columns = useColumns();
  return (
    <>
      {topOfPage && <InlineScript html={MARK_LOADED} />}
      <ul role="list" className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <Card key={project.slug} project={project} index={i} columns={columns} top={topOfPage && i < 3 ? i : null} />
        ))}
      </ul>
    </>
  );
}

function Card({
  project,
  index,
  columns,
  top,
}: {
  project: Project;
  index: number;
  columns: number;
  /** 0, 1 or 2 if the card can be at the top of the page, else null. The first two always are (a
   *  phone shows the start of the second), the third only in 3 columns. */
  top: number | null;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const loaded = usePictureLoaded(picture);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduceMotion = useReduceMotion();
  const shown = inView || reduceMotion;
  // Published story: the whole card opens it (stretched title link). The GitHub circle, the site
  // link and the screenshot sit above it (z-10) and keep their own actions.
  const linked = isLinkedStory(project);
  const lift = linked ? "relative z-10" : "";
  const stagger = FADE.step * (index % columns);
  const delayMs = FADE.base + stagger;
  const atTop = top !== null && (top < 2 || columns === 3);
  const fade = shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0";

  return (
    <li
      ref={ref}
      style={{ "--fade-delay": `${delayMs}ms` } as React.CSSProperties}
      className={`${linked ? "cue-group relative " : ""}cue-card flex flex-col gap-3 rounded-[14px] border border-ink/30 bg-tint/34 p-3.5 motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
        top === null ? fade : top === 2 ? `${fade} lg:translate-y-0 lg:opacity-100` : ""
      }`}
    >
      {/* suppressHydrationWarning: MARK_LOADED may have added data-in by the time React looks. */}
      <div ref={picture} data-top={top ?? undefined} suppressHydrationWarning>
        <Screenshot
          project={project}
          index={index}
          focused={shown && (loaded || top === null)}
          delayMs={atTop ? stagger : delayMs + FOCUS_LAG_MS}
          lift={lift}
          top={top !== null}
        />
      </div>
      <div>
        {linked ? (
          <h3 className="cue-title font-serif text-[20px] leading-[1.2] font-normal">
            <Link
              href={`/projects/${project.slug}`}
              className="cue-link outline-none after:absolute after:inset-0 after:rounded-[14px] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
            >
              {project.title}
            </Link>
          </h3>
        ) : (
          <h3 className="font-serif text-[20px] leading-[1.2] font-normal">{project.title}</h3>
        )}
        <p className="mt-0.5 text-[13px] text-ink/70">{cardMeta(project)}</p>
      </div>
      <p className="text-[15px] leading-[1.55]">{project.summary}</p>
      <TagList tags={project.tags} />
      {(project.github || project.site) && (
        <div className="flex items-center gap-4">
          {project.github && (
            // The hero link buttons' material, scaled down (as in the home projects cell).
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} on GitHub`}
              className={`${linked ? "relative z-10 " : ""}flex size-8 items-center justify-center rounded-full border border-ink/38 bg-tint/34 text-ink/82 transition-colors duration-200 ease-out hover:border-accent/60 hover:text-accent motion-reduce:transition-none`}
            >
              <GithubIcon size={15} />
            </a>
          )}
          {project.site && (
            linked ? (
              <span className="relative z-10">
                <UnderlineLink href={project.site} newTab ariaLabel={`visit ${project.title}, opens in a new tab`}>
                  {SITE_LINK_LABEL}
                </UnderlineLink>
              </span>
            ) : (
              <UnderlineLink href={project.site} newTab ariaLabel={`visit ${project.title}, opens in a new tab`}>
                {SITE_LINK_LABEL}
              </UnderlineLink>
            )
          )}
        </div>
      )}
    </li>
  );
}

/** 16:10 screenshot with the focus pull (a picture in another shape is shown whole, centered in the
 *  same 16:10 space with the card showing around it); a labeled [screenshot] gradient while there's no image. */
function Screenshot({
  project,
  index,
  focused,
  delayMs,
  lift,
  top,
}: {
  project: Project;
  index: number;
  focused: boolean;
  delayMs: number;
  /** "relative z-10" when the card links to its story, so the viewer stays clickable above the link. */
  lift: string;
  /** At the top of the page: load it at once, with its blurred copy in its place until then. */
  top: boolean;
}) {
  const blur = top && !focused ? PROJECT_BLURS[project.demo?.poster ?? project.image.src] : undefined;
  const style: React.CSSProperties = {
    transitionDelay: `${delayMs}ms`,
    ...(blur && { background: `#141414 url(${blur}) center / contain no-repeat` }),
  };
  const focusPull = `card-focus w-full rounded-lg transition-[filter] duration-800 ease-[ease] motion-reduce:filter-none motion-reduce:transition-none ${
    focused ? "filter-none" : "blur-[5px] brightness-115"
  }`;

  if (project.demo) {
    return <DemoImage demo={project.demo} className={`aspect-[16/10] ${focusPull}`} buttonClassName={lift} style={style} priority={top} expandMark />;
  }

  const { width, height } = project.image;
  if (width && height) {
    const ratio = width / height;
    return (
      <div className={`${lift} grid aspect-[16/10] place-items-center`}>
        <div style={{ width: `${Math.min(1, ratio / 1.6) * 100}%` }}>
          <ScreenshotViewer src={project.image.src} alt={project.image.alt} ratio={ratio} className="w-full rounded-lg" expandMark>
            <Image
              src={project.image.src}
              alt={project.image.alt}
              width={400}
              height={Math.round(400 / ratio)}
              preload={top}
              style={{ ...style, aspectRatio: ratio }}
              className={focusPull}
            />
          </ScreenshotViewer>
        </div>
      </div>
    );
  }

  if (project.image.src) {
    return (
      <ScreenshotViewer src={project.image.src} alt={project.image.alt} className={`${lift ? "relative z-10 " : ""}w-full rounded-lg`} expandMark>
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={400}
          height={250}
          preload={top}
          style={style}
          className={`aspect-[16/10] object-cover ${focusPull}`}
        />
      </ScreenshotViewer>
    );
  }

  // [screenshot] placeholder until the project has an image.
  return (
    <div
      role="img"
      aria-label={project.image.alt}
      style={{ ...style, background: PLACEHOLDER_GRADIENTS[index % PLACEHOLDER_GRADIENTS.length] }}
      className={`grid place-items-center text-[12px] text-cream aspect-[16/10] ${focusPull}`}
    >
      [screenshot]
    </div>
  );
}
