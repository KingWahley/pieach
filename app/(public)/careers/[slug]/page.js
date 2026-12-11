// app/(public)/careers/[slug]/page.js
import { createServerClient } from "@/lib/supabase/server";
import CareerDetailClient from "./CareerDetailClient";

export async function generateStaticParams() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("vacancies")
    .select("id")
    .eq("status", "published");

  const params = (data || []).map((job) => ({
    slug: job.id,
  }));
  params.push({ slug: '_' });
  return params;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return { title: "Careers | PIEACH Limited" };
  }
  const supabase = createServerClient();
  const { data: job } = await supabase
    .from("vacancies")
    .select("*")
    .eq("id", slug)
    .maybeSingle();

  if (!job) {
    return { title: "Position Not Found" };
  }

  return {
    title: `${job.title} | Careers | PIEACH Limited`,
    description: job.description,
  };
}

export default async function CareerDetailsPage({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return <CareerDetailClient initialJob={null} initialRelated={[]} />;
  }

  const supabase = createServerClient();
  const { data: job } = await supabase
    .from("vacancies")
    .select("*")
    .eq("id", slug)
    .maybeSingle();

  if (!job) {
    return <CareerDetailClient initialJob={null} initialRelated={[]} />;
  }

  const { data: allJobs } = await supabase
    .from("vacancies")
    .select("*")
    .eq("status", "published")
    .neq("id", job.id);

  const relatedJobs = (allJobs || []).slice(0, 2);

  return <CareerDetailClient initialJob={job} initialRelated={relatedJobs} />;
}
