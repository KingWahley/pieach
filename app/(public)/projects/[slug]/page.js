// app/(public)/projects/[slug]/page.js
import { createServerClient } from "@/lib/supabase/server";
import ProjectDetailClient from "./ProjectDetailClient";

export async function generateStaticParams() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('projects')
    .select('slug')
    .neq('status', 'Draft');

  const params = (data || []).map((project) => ({
    slug: project.slug,
  }));
  params.push({ slug: '_' });
  return params;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return { title: "Projects | PIEACH Limited" };
  }
  const supabase = createServerClient();
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} | PIEACH Projects`,
    description: project.description,
  };
}

export default async function ProjectDetailsPage({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return <ProjectDetailClient initialProject={null} initialRelated={[]} />;
  }

  const supabase = createServerClient();
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) {
    return <ProjectDetailClient initialProject={null} initialRelated={[]} />;
  }

  const { data: allProjects } = await supabase
    .from('projects')
    .select('*')
    .neq('status', 'Draft')
    .neq('slug', project.slug);

  const related = (allProjects || []).filter((p) => {
    if (p.groups && p.groups.some(g => project.groups && project.groups.includes(g))) {
      return true;
    }
    const cat1 = (project.category || "").toLowerCase();
    const cat2 = (p.category || "").toLowerCase();
    if (cat1.includes("residential") && cat2.includes("residential")) return true;
    if (cat1.includes("commercial") && cat2.includes("commercial")) return true;
    if (cat1.includes("hospitality") && cat2.includes("hospitality")) return true;
    if (cat1.includes("planning") && cat2.includes("planning")) return true;
    if (cat1.includes("sustainable") && cat2.includes("sustainable")) return true;
    return false;
  }).slice(0, 3);

  return <ProjectDetailClient initialProject={project} initialRelated={related} />;
}
