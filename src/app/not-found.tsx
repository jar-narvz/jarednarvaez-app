import NotFoundPage from "@/components/NotFoundPage";
import { notFoundMetadata } from "@/lib/notFoundMetadata";

// Shown for any address that isn't a page, and for unpublished project stories (notFound()).
export const metadata = notFoundMetadata;

export default function NotFound() {
  return <NotFoundPage />;
}
