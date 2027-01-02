import Link from "next/link";

// The site's text link (docs/visual-system.md → Color): accent text with a Sun gold underline that
// doubles to 2px on hover (2027-01-02).
// Used for "view project →", "all projects →", "open the scrapbook →" and connect's links.
// `newTab` is for external pages: a plain <a> that opens in a new tab.
export default function UnderlineLink({
  href,
  newTab,
  ariaLabel,
  children,
}: {
  href: string;
  newTab?: boolean;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  // The invisible border around it is a bigger tap target.
  const className = "relative after:absolute after:-inset-x-2 after:-inset-y-2.5 border-b border-underline pb-px text-[15px] font-medium text-accent transition-shadow duration-200 ease-out hover:shadow-[0_1px_0_var(--underline)] motion-reduce:transition-none";

  if (newTab) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}
