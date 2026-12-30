import type { Metadata } from "next";

/**
 * A subpage's title and link preview. A page's own `openGraph` replaces the home page's instead of
 * adding to it, so the preview image has to be named again or shared links lose it.
 */
export function pageMetadata(title: string, description?: string): Metadata {
  const words = description ? { title, description } : { title };
  const images = [{ url: "/opengraph-image.png", width: 1200, height: 630 }];
  return {
    ...words,
    openGraph: { ...words, type: "website", images },
    twitter: { ...words, card: "summary_large_image", images },
  };
}
