// app/(public)/blog/page.js
import BlogPageClient from "./BlogPageClient";

export const metadata = {
  title: "Blog | PIEACH Limited",
  description: "Read our articles on minimalist architecture, sustainable design, interior space psychology, and vertical urban developments.",
};

export default function BlogPage() {
  return <BlogPageClient />;
}
