import { createServerClient } from "@/lib/supabase/server";
import BlogPageClient from "./BlogPageClient";

export const metadata = {
  title: "Blog | PIEACH Limited",
  description: "Read our articles on minimalist architecture, sustainable design, interior space psychology, and vertical urban developments.",
};

export default async function BlogPage() {
  const supabase = createServerClient();

  const { data: dbCategories } = await supabase
    .from('blog_categories')
    .select('*')
    .order('name');

  const defaultCategories = [
    { id: '1', name: 'Practice' },
    { id: '2', name: 'Sustainability' },
    { id: '3', name: 'Interior Design' },
    { id: '4', name: 'Urban Planning' },
    { id: '5', name: 'Design Theory' },
    { id: '6', name: 'Project Running' }
  ];

  const categories = dbCategories && dbCategories.length > 0 ? dbCategories : defaultCategories;

  const { data: blogPosts } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('status', 'published');

  const initialPosts = (blogPosts || []).map(post => ({
    ...post,
    readTime: post.read_time || '8 MIN READ'
  }));

  return <BlogPageClient initialPosts={initialPosts} initialCategories={categories} />;
}
