import { pageMetadata } from "@/lib/pageMetadata";
import ProjectsPage from "./ProjectsPage";

// /projects (docs/design.md → Projects page, decided 2026-10-30): every project as a grid card in
// two groups, strongest first, on the teal sea background. Title lowercase like the home page's.
const TITLE = "projects · jared narvaez";

export const metadata = pageMetadata(TITLE);

export default function Projects() {
  return <ProjectsPage />;
}
