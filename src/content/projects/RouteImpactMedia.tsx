import FocusImage from "@/components/FocusImage";

// The route-impact story's own pieces (Jared, 2026-12-30): playground clips and the results table.
// Clips are screen recordings of the live playground on snapshot 261027, saved as animated WebP
// (a third of the GIF's size); FocusImage loops them on screen and shows the still otherwise.

/** A playground clip: /route-impact-<name>.webp, with its last frame as the still. */
export function Clip({ name, alt, caption, poster }: { name: string; alt: string; caption: string; poster?: string }) {
  const src = `/route-impact-${name}.webp`;
  const still = poster ?? `/route-impact-${name}-poster.png`;
  return (
    <figure className="my-6">
      <FocusImage src={src} alt={alt} demo={{ src, poster: still, width: 960, height: 600, alt }} />
      <figcaption className="mt-1.5 text-[13px] text-ink/70">{caption}</figcaption>
    </figure>
  );
}

/** Two figures side by side, stacked on phones. */
export function SideBySide({ children }: { children: React.ReactNode }) {
  return <div className="my-6 grid gap-3.5 sm:grid-cols-2 [&>figure]:my-0">{children}</div>;
}

// Counted from results/<date>/impact.json in the route-impact repo at 95ac6f1 (54 days, 2026-10-24
// to 2026-12-29), and results/samples/bay-bridge/impact.json for the last row.
const RESULTS = [
  { when: "October", days: "6", broken: "0", slowed: "0", risk: "low" },
  { when: "November", days: "21", broken: "0", slowed: "0", risk: "low" },
  { when: "December", days: "27", broken: "0", slowed: "0", risk: "low" },
  { when: "Pretend Bay Bridge closure", days: "test", broken: "2", slowed: "347", risk: "high" },
];

export function ResultsTable() {
  const cell = "py-2.5 pl-3 text-right tabular-nums";
  return (
    <table className="my-6 w-full border-collapse text-[15px] leading-[1.4]">
      <caption className="mt-2 caption-bottom text-left text-[13px] text-ink/70">
        Results through December 29. Each day checks the same 5,660 trips.
      </caption>
      <thead>
        <tr className="border-b border-ink/22 text-[13px] text-ink/70">
          <th scope="col" className="py-2 text-left font-normal">when</th>
          <th scope="col" className="py-2 pl-3 text-right font-normal">days</th>
          <th scope="col" className="py-2 pl-3 text-right font-normal">broken trips</th>
          <th scope="col" className="py-2 pl-3 text-right font-normal">slowed trips</th>
          <th scope="col" className="py-2 pl-3 text-right font-normal">risk</th>
        </tr>
      </thead>
      <tbody>
        {RESULTS.map((r) => (
          <tr key={r.when} className="border-b border-ink/22">
            <th scope="row" className="py-2.5 text-left font-normal">{r.when}</th>
            <td className={cell}>{r.days}</td>
            <td className={cell}>{r.broken}</td>
            <td className={cell}>{r.slowed}</td>
            <td className={cell}>{r.risk}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
