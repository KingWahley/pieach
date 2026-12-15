// app/(public)/blog/[slug]/page.js
// A single template page is exported ("_"); .htaccess serves it for every
// /blog/<slug>/ URL and the client loads live data from Supabase.
import BlogDetailClient from "./BlogDetailClient";

export function generateStaticParams() {
  return [{ slug: '_' }];
}

export const metadata = {
  title: "Blog | PIEACH Limited",
};

export default function BlogPostPage() {
  return <BlogDetailClient />;
}
