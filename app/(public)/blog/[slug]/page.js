// app/(public)/blog/[slug]/page.js
import { createServerClient } from "@/lib/supabase/server";
import BlogDetailClient from "./BlogDetailClient";

export async function generateStaticParams() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('blog_posts')
    .select('slug')
    .eq('status', 'published');

  const params = (data || []).map((post) => ({
    slug: post.slug,
  }));
  params.push({ slug: '_' });
  return params;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return { title: "Blog | PIEACH Limited" };
  }
  const supabase = createServerClient();
  const { data: post } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!post) {
    return { title: "Article Not Found" };
  }

  return {
    title: `${post.title} | PIEACH Blog`,
    description: post.summary,
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return <BlogDetailClient initialPost={null} />;
  }

  const supabase = createServerClient();
  const { data: post } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  return <BlogDetailClient initialPost={post || null} />;
}
