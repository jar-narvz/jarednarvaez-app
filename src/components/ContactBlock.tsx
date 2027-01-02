"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type Ref } from "react";
import SectionHeading from "@/components/SectionHeading";
import SectionLabel from "@/components/SectionLabel";
import { connect } from "@/data/connect";
import { links } from "@/data/links";

// The contact block (docs/visual-system.md → Connect → Contact block), shared by the home page's
// connect section and the end of every subpage (Subpages → Subpage header and contact block,
// decided 2026-10-30): label → heading → line → email with a "copy" pill → LinkedIn · GitHub ·
// Résumé. Layout values follow docs/reference/home-mockup.html. `brightOnPhones` is the home page's
// full-strength phone text (2026-12-28); subpages have a calmer background and keep the dimmed line.

/** How long the pill says "copied" (Motion inventory: instant swap, 1.4s). */
const COPIED_MS = 1400;

const CONTACT_LINKS = [
  { label: "LinkedIn", href: links.linkedin },
  { label: "GitHub", href: links.github },
  { label: "Résumé", href: links.resume },
];

// The underline doubles on hover, like UnderlineLink's.
const LINK =
  "relative border-b border-underline pb-px transition-shadow duration-200 ease-out hover:shadow-[0_1px_0_var(--underline)] after:absolute after:-inset-x-2 after:-inset-y-2.5 motion-reduce:transition-none";

export default function ContactBlock({ ref, brightOnPhones }: { ref?: Ref<HTMLDivElement>; brightOnPhones?: boolean }) {
  return (
    <div ref={ref} className="w-[min(320px,100%)]">
      <SectionLabel>{connect.label}</SectionLabel>
      <SectionHeading>{connect.heading}</SectionHeading>
      <p className={`mt-2.5 text-[17px] text-ink/88 ${brightOnPhones ? "portrait:text-ink day:text-ink" : ""}`}>{connect.line}</p>

      <p className="mt-4.5 flex flex-wrap items-center gap-2.5 text-[17px] font-medium">
        <span id="contact-email">{links.email}</span>
        <CopyPill text={links.email} targetId="contact-email" />
      </p>

      <ul role="list" className="mt-3.5 flex gap-4 text-[14px]">
        {CONTACT_LINKS.map((link) => (
          <li key={link.label}>
            {link.href.startsWith("/") ? (
              // Pages on this site (the /resume page) open in place.
              <Link href={link.href} className={LINK}>
                {link.label}
              </Link>
            ) : (
              <a
                href={link.href}
                // External destinations open in a new tab; "#" placeholders stay put.
                {...(link.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className={LINK}
              >
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "copy" pill: copies the email, says "copied" for 1.4s. If the clipboard is blocked, it selects
 *  the address instead and says "selected". A hidden live region announces the result. */
function CopyPill({ text, targetId }: { text: string; targetId: string }) {
  const [status, setStatus] = useState<"copy" | "copied" | "selected">("copy");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      const el = document.getElementById(targetId);
      const selection = window.getSelection();
      if (el && selection) {
        const range = document.createRange();
        range.selectNodeContents(el);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setStatus("selected");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("copy"), COPIED_MS);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        className="relative cursor-pointer rounded-full border border-underline/50 transition-colors duration-200 ease-out hover:border-underline motion-reduce:transition-none after:absolute after:-inset-x-2 after:-inset-y-2 bg-tint/30 px-2.5 py-0.75 text-[12px] font-normal text-accent"
      >
        {status}
      </button>
      <span role="status" className="sr-only">
        {status === "copied" ? "Email address copied" : status === "selected" ? "Email address selected" : ""}
      </span>
    </>
  );
}
