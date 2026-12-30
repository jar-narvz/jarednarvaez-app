import type { Metadata } from "next";

// The 404 page's title. Shared, because a route that calls notFound() keeps its own metadata
// (projects/[slug]) and would otherwise show the wrong title over the 404 page.
const TITLE = "page not found · jared narvaez";

export const notFoundMetadata: Metadata = {
  title: TITLE,
  openGraph: { title: TITLE },
  twitter: { title: TITLE },
};
