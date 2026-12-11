'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase/client';

const formatBlogContent = (content) => {
  if (!content) return '';
  if (content.includes('<p>') || content.includes('<div>') || content.includes('<br>') || content.includes('<h')) {
    return content;
  }
  return content
    .split(/\r?\n\r?\n/)
    .map(para => `<p>${para.replace(/\r?\n/g, '<br />')}</p>`)
    .join('');
};

export default function BlogDetailClient({ initialPost }) {
  const pathname = usePathname();
  const segments = (pathname || '').split('/').filter(Boolean);
  const urlSlug = segments[1] ? decodeURIComponent(segments[1]) : null;

  const [post, setPost] = useState(initialPost);
  const [loading, setLoading] = useState(!initialPost);

  useEffect(() => {
    if (!urlSlug || urlSlug === '_') return;
    if (initialPost && initialPost.slug === urlSlug) return;

    let active = true;
    setLoading(true);
    supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', urlSlug)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setPost(data || null);
        if (data?.title) document.title = `${data.title} | PIEACH Blog`;
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [urlSlug, initialPost]);

  if (loading) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center">
        <p className="font-sans text-xs uppercase tracking-widest text-neutral-400">Loading article...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center px-4">
        <h1 className="font-serif text-3xl text-brand-brown mb-4">Article Not Found</h1>
        <Link href="/blog" className="text-xs font-bold uppercase tracking-widest text-brand-gold hover:underline">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white text-neutral-900 pt-32 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-brand-gold transition duration-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to Blog
          </Link>
        </div>

        {/* Article Header */}
        <header className="border-b border-neutral-100 pb-8 mb-10">
          <div className="flex items-center space-x-2 text-[10px] font-bold tracking-widest text-brand-gold uppercase mb-4">
            <span>{post.category}</span>
            <span className="text-neutral-300">•</span>
            <span>{post.read_time || post.readTime || '8 MIN READ'}</span>
          </div>
          <h1 className="font-sans font-black text-3xl sm:text-4xl lg:text-5xl text-neutral-950 leading-tight tracking-tight uppercase mb-6">
            {post.title}
          </h1>
          <div className="flex items-center space-x-3 text-xs text-neutral-400 font-light">
            <span>Published on {post.date}</span>
            <span>•</span>
            <span>By {post.author || 'PIEACH Studio'}</span>
          </div>
        </header>

        {/* Cover Image */}
        {post.image && (
          <div className="relative aspect-[16/9] w-full rounded-sm overflow-hidden bg-neutral-100 shadow-md mb-12">
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="100vw"
              priority
              className="object-cover"
            />
          </div>
        )}

        {/* Article Content */}
        <div
          className="prose prose-neutral max-w-none font-sans text-neutral-700 text-sm sm:text-base leading-relaxed font-light space-y-6
            prose-headings:text-neutral-950 prose-headings:font-bold prose-h3:text-lg prose-h3:mt-8
            prose-blockquote:border-l-4 prose-blockquote:border-brand-gold prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-neutral-600 prose-blockquote:font-serif
            prose-ul:list-disc prose-ul:pl-6 prose-li:my-2"
          dangerouslySetInnerHTML={{ __html: formatBlogContent(post.content) }}
        />

      </div>
    </article>
  );
}
