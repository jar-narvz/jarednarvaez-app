"use client";

import { useEffect } from "react";
import Footer from "@/components/Footer";
import MissingStar from "@/components/MissingStar";
import SubpageHeader from "@/components/SubpageHeader";
import SubpageSky, { useSubpageDark } from "@/components/SubpageSky";
import UnderlineLink from "@/components/UnderlineLink";
import { setPageText } from "@/lib/sky/starless";
import { HOME_COAST } from "@/lib/sky/subpagePalettes";

// The 404 page (docs/visual-system.md → Subpages → 404, decided 2026-12-29): the home page's coast
// held at midnight, or midday in light mode, with a constellation that has lost a star.
export default function NotFoundPage() {
  const [dark, flip] = useSubpageDark();

  // The night sky is full of stars, so keep them out from behind the text and the constellation.
  useEffect(() => {
    const text = document.querySelectorAll<HTMLElement>("main :is(h1, p, svg), header :is(a, button)");
    setPageText([...text].map((el) => ({ el })));
    return () => setPageText([]);
  }, []);

  return (
    <div className="flex min-h-svh flex-col">
      <SubpageSky palette={HOME_COAST} dark={dark} coast />
      {/* No contact block here, so "contact" goes to the home page's. */}
      <SubpageHeader dark={dark} onFlip={flip} contactHref="/#contact" />

      <main className="flex flex-1 items-center pt-24 pr-(--content-r) pb-20 pl-(--content-l) [text-shadow:var(--text-shadow)]">
        {/* Desktop: text left, constellation on the open side of the sky. Phones: constellation on top. */}
        <div className="flex w-full -translate-y-[4vh] flex-col gap-8 md:flex-row-reverse md:items-center md:justify-between">
          <div>
            <MissingStar scale={0.92} className="-ml-3 md:hidden" />
            <MissingStar scale={1.2} className="hidden md:block lg:hidden" />
            <MissingStar scale={1.5} className="hidden lg:block" />
          </div>
          <div>
            <h1 className="font-serif text-[clamp(52px,7.5vw,72px)] leading-[0.95] font-normal tracking-[-0.045em]">404</h1>
            <p className="mt-6 text-[17px] leading-[1.65]">page not found</p>
            <p className="mt-7 flex gap-6">
              <UnderlineLink href="/">home →</UnderlineLink>
              <UnderlineLink href="/projects">projects →</UnderlineLink>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
