// app/(public)/projects/page.js
import ProjectsPageClient from "./ProjectsPageClient";

export const metadata = {
  title: "Projects | PIEACH Limited",
  description: "Browse our architectural, master planning, and interior design portfolio. Explore selected residential and commercial projects.",
};

export default function ProjectsPage() {
  return <ProjectsPageClient />;
}
