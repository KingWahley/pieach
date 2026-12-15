// app/(public)/projects/[slug]/page.js
// A single template page is exported ("_"); .htaccess serves it for every
// /projects/<slug>/ URL and the client loads live data from Supabase.
import ProjectDetailClient from "./ProjectDetailClient";

export function generateStaticParams() {
  return [{ slug: '_' }];
}

export const metadata = {
  title: "Projects | PIEACH Limited",
};

export default function ProjectDetailsPage() {
  return <ProjectDetailClient />;
}
