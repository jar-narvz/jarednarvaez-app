"use client";

import { useRef } from "react";
import ContactBlock from "@/components/ContactBlock";
import FocusImage from "@/components/FocusImage";
import Footer from "@/components/Footer";
import SectionLabel from "@/components/SectionLabel";
import StoryStars from "@/components/StoryStars";
import SubpageHeader from "@/components/SubpageHeader";
import SubpageSky, { useSubpageDark } from "@/components/SubpageSky";
import UnderlineLink from "@/components/UnderlineLink";
import { SITE_LINK_LABEL, type Project } from "@/data/projects";
import { GithubIcon } from "@/icons/lineIcons";
import { storyImage } from "@/lib/story";
import { TEAL_SEA } from "@/lib/sky/subpagePalettes";

// A project's story page (docs/superpowers/specs/2026-11-08-project-detail-pages-design.md →
// Layout; top of the page redesigned 2026-12-27): the subpage header, the meta line as a gold section
// label, a large title, what the project is (its card summary), the intro line, the link row (only links the project has), the lead
// screenshot, then the essay in a 680px column centered in the content column, and the subpage
// ending like /resume. The star bar runs across the top. No "← all projects": the header already has "projects".

/** The lead picture, the story's own demo or the project's (in its own shape) if it has one, else its
 *  screenshot (16:10 unless the image gives a size): full column width, 8px radius, focus pull, opens large on click. */
function LeadImage({ project }: { project: Project }) {
  const demo = project.story?.demo ?? project.demo;
  if (demo && !project.story?.image) return <FocusImage src={demo.src} alt={demo.alt} demo={demo} priority />;
  return <FocusImage {...storyImage(project)} priority />;
}

export default function StoryPage({
  project,
  meta,
  children,
}: {
  project: Project;
  meta: string;
  children: React.ReactNode;
}) {
  const [dark, flip] = useSubpageDark();
  const articleRef = useRef<HTMLElement>(null);
  const leadImage = <LeadImage project={project} />;

  return (
    <>
      <SubpageSky palette={TEAL_SEA} dark={dark} />
      <SubpageHeader dark={dark} onFlip={flip} />
      <StoryStars articleRef={articleRef} />

      <main className="pr-(--content-r) pl-(--content-l) pt-30 [text-shadow:var(--text-shadow)]">
        <div className="mx-auto max-w-[680px]">
          <SectionLabel>{meta}</SectionLabel>
          <h1 className="mt-4 font-serif text-[clamp(46px,8vw,72px)] leading-[1.02] font-normal tracking-[-0.03em] text-balance">
            {project.title}
          </h1>

          {/* What it is, before where to go: the hero line's 20px at full strength, so it leads and the
              italic line under it stays an aside (2026-12-30). */}
          <p className="mt-5 text-[20px] leading-[1.45] text-pretty">{project.summary}</p>

          {project.story && (
            <p className="mt-4 font-serif text-[18px] leading-[1.5] text-ink/88 italic">{project.story.intro}</p>
          )}

          {(project.github || project.site) && (
            <div className="mt-6 flex items-center gap-4">
              {project.github && (
                // The /projects cards' GitHub circle.
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} on GitHub`}
                  className="flex size-8 items-center justify-center rounded-full border border-ink/38 bg-tint/34 text-ink/82 transition-colors duration-200 ease-out hover:border-accent/60 hover:text-accent motion-reduce:transition-none"
                >
                  <GithubIcon size={15} />
                </a>
              )}
              {project.site && (
                <UnderlineLink href={project.site} newTab ariaLabel={`visit ${project.title}, opens in a new tab`}>
                  {SITE_LINK_LABEL}
                </UnderlineLink>
              )}
            </div>
          )}

          <div className="mt-8">{leadImage}</div>

          <article ref={articleRef} className="mt-2">
            {children}
          </article>
        </div>

        {/* The home page's contact block under a full-width rule, spaced like /projects. */}
        <section
          id="contact"
          className="mt-[clamp(72px,12vh,140px)] border-t border-ink/22 py-[clamp(72px,12vh,140px)]"
        >
          <ContactBlock />
        </section>
      </main>
      <Footer />
    </>
  );
}
