/** A blank letter-size sheet that holds the résumé's place while it loads, so nothing below it jumps. */
export default function PdfSheet() {
  return <div className="aspect-[8.5/11] w-full bg-[#FFFFFF]" aria-hidden="true" />;
}
