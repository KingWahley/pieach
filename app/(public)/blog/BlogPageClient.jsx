'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import CTASection from '@/components/sections/CTASection';
import { supabase } from '@/lib/supabase/client';

function BlogContent({ initialPosts, initialCategories }) {
  const searchParams = useSearchParams();
  const selectedCategory = searchParams?.get('category') || '';

  const [posts, setPosts] = useState(initialPosts || []);
  const [categories, setCategories] = useState(initialCategories || []);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const [{ data: dbCategories }, { data: blogPosts }] = await Promise.all([
          supabase.from('blog_categories').select('*').order('name'),
          supabase.from('blog_posts').select('*').eq('status', 'published'),
        ]);
        if (!active) return;
        if (dbCategories && dbCategories.length > 0) setCategories(dbCategories);
        if (blogPosts) {
          setPosts(blogPosts.map(post => ({
            ...post,
            readTime: post.read_time || '8 MIN READ',
          })));
        }
      } catch (err) {
        console.error('Failed to refresh blog posts:', err);
      }
    }
    refresh();
    return () => { active = false; };
  }, []);

  const filteredArticles = selectedCategory
    ? posts.filter(p => (p.category || '').toLowerCase() === selectedCategory.toLowerCase())
    : posts;

  const featuredPost = posts[0] || null;

  return (
    <div className="bg-white text-neutral-900 pt-20">

      {/* 1. Category Tags Bar */}
      <div className="w-full bg-[#F9F7F5] border-b border-[#E5DCD3] py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <style dangerouslySetInnerHTML={{__html: `
            .tags-container::-webkit-scrollbar {
              display: none;
            }
          `}} />
          <div
            className="tags-container flex flex-nowrap items-center justify-start md:justify-center overflow-x-auto whitespace-nowrap gap-x-8 py-1"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            <Link
              href="/blog"
              className={`font-sans text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] transition duration-200 shrink-0 ${
                !selectedCategory
                  ? 'text-brand-gold border-b-2 border-brand-gold pb-1'
                  : 'text-brand-brown/70 hover:text-brand-brown'
              }`}
            >
              ALL
            </Link>

            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <Link
                  key={cat.id || cat.name}
                  href={`/blog?category=${encodeURIComponent(cat.name)}`}
                  className={`font-sans text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] transition duration-200 shrink-0 ${
                    isSelected
                      ? 'text-brand-gold border-b-2 border-brand-gold pb-1'
                      : 'text-brand-brown/70 hover:text-brand-brown'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Featured Post Hero Banner */}
      {featuredPost && (
      <section className="bg-[#F9F7F5] border-b border-[#E5DCD3] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

            {/* Left Column: Featured Image & Title */}
            <div className="lg:col-span-7 space-y-6">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="relative block aspect-[21/10] w-full overflow-hidden bg-neutral-100 border border-brand-brown/10"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center zoom-effect"
                  style={{ backgroundImage: `url('${featuredPost.image || '/assets/service_mgmt.png'}')` }}
                />
              </Link>
              <div className="space-y-2">
                <span className="font-sans font-bold text-[10px] tracking-[0.25em] text-brand-gold uppercase block">
                  {featuredPost.category} / {featuredPost.date}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-brand-brown font-normal uppercase tracking-wide">
                  <Link href={`/blog/${featuredPost.slug}`} className="hover:text-brand-gold transition duration-200">
                    {featuredPost.title}
                  </Link>
                </h2>
              </div>
            </div>

            {/* Right Column: Statement Text (Separated by Vertical Line) */}
            <div className="lg:col-span-5 lg:border-l lg:border-[#E5DCD3] lg:pl-16 flex flex-col justify-center py-4">
              <p className="font-serif text-brand-brown/85 text-base sm:text-lg leading-relaxed font-light">
                Architectural perspectives, insights, and dialogues from the visionaries at Pieach.
              </p>
              <p className="font-serif text-brand-brown/70 text-[15px] sm:text-base leading-relaxed font-light mt-4">
                This digital journal is our space for architectural discourse—a collective archive of the stories behind the structures. We compile lessons learned, research, and reflections on our practice.
              </p>
            </div>

          </div>
        </div>
      </section>
      )}

      {/* 2. Studio Journal Section */}
      <section className="py-24 bg-white text-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16">
            <div>
              <span className="font-sans font-bold text-[10px] sm:text-xs tracking-[0.25em] text-[#B5A898] uppercase block mb-3">
                STUDIO JOURNAL
              </span>
              <h2 className="font-sans font-black text-4xl sm:text-5xl tracking-tight leading-none text-neutral-950">
                Architectural<br />
                <span className="font-serif italic font-normal text-[#C0B4A5] tracking-normal">
                  Perspectives
                </span>
              </h2>
            </div>
            <div>
              <Link
                href="/blog"
                className="inline-flex items-center justify-center bg-[#C0B4A5] hover:bg-brand-brown hover:text-white text-white text-[10px] font-bold uppercase tracking-widest px-8 py-4 transition duration-300 rounded-none shadow-sm"
              >
                VIEW ALL ARTICLES
              </Link>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {filteredArticles.map((article, index) => (
              <article key={article.id || index} className="flex flex-col space-y-6">

                {/* Image Container */}
                <Link
                  href={`/blog/${article.slug}`}
                  className="relative aspect-[3/2] overflow-hidden bg-neutral-100 block"
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center zoom-effect"
                    style={{ backgroundImage: `url('${article.image}')` }}
                  />
                </Link>

                {/* Details */}
                <div className="space-y-4">
                  <span className="font-sans font-bold text-[10px] tracking-[0.2em] text-[#B5A898] uppercase block">
                    {article.date} / {article.category}
                  </span>

                  <h3 className="font-serif text-xl sm:text-2xl text-brand-brown font-semibold leading-tight hover:text-brand-gold transition duration-200">
                    <Link href={`/blog/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>

                  <p className="font-serif text-neutral-600 text-sm sm:text-base leading-relaxed font-light whitespace-pre-line">
                    {article.summary}
                  </p>

                  <div className="pt-2">
                    <Link
                      href={`/blog/${article.slug}`}
                      className="inline-block font-sans font-bold text-[10px] uppercase tracking-widest text-brand-brown hover:text-brand-gold pb-1 border-b border-brand-brown hover:border-brand-gold transition duration-200"
                    >
                      READ FULL ARTICLE
                    </Link>
                  </div>
                </div>

              </article>
            ))}
          </div>

        </div>
      </section>

      {/* 3. Featured Categories */}
      <section className="pb-24 bg-white text-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-none group flex items-center justify-center text-center p-8 bg-neutral-900">
              <div
                className="absolute inset-0 z-0 bg-cover bg-center opacity-40 scale-102 transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: "url('/assets/blog_house.png')" }}
              />
              <div className="absolute inset-0 z-10 bg-black/30" />

              <div className="relative z-20 max-w-md space-y-4">
                <h3 className="font-serif text-2xl sm:text-4xl text-white font-normal">
                  Sustainable Architecture
                </h3>
                <p className="font-sans text-neutral-300 text-xs sm:text-sm font-light">
                  Low impact design for modern living.
                </p>
                <div className="pt-2">
                  <Link
                    href="/blog"
                    className="inline-block font-sans font-bold text-[10px] uppercase tracking-widest text-[#B5A898] hover:text-white pb-1 border-b border-[#B5A898] hover:border-white transition duration-200"
                  >
                    READ ARTICLES &nbsp;&rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-none group flex items-center justify-center text-center p-8 bg-neutral-900">
              <div
                className="absolute inset-0 z-0 bg-cover bg-center opacity-40 scale-102 transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: "url('/assets/blog_interior.png')" }}
              />
              <div className="absolute inset-0 z-10 bg-black/30" />

              <div className="relative z-20 max-w-md space-y-4">
                <h3 className="font-serif text-2xl sm:text-4xl text-white font-normal">
                  Contemporary African Design
                </h3>
                <p className="font-sans text-neutral-300 text-xs sm:text-sm font-light">
                  Redefining vernacular architecture for modern cities.
                </p>
                <div className="pt-2">
                  <Link
                    href="/blog"
                    className="inline-block font-sans font-bold text-[10px] uppercase tracking-widest text-[#B5A898] hover:text-white pb-1 border-b border-[#B5A898] hover:border-white transition duration-200"
                  >
                    READ ARTICLES &nbsp;&rarr;
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Journal Statement / Quote Section */}
      <section className="bg-[#F9F7F5] py-24 text-center border-t border-[#E5DCD3] border-b border-neutral-100">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 flex flex-col items-center">
          <span className="font-sans font-bold text-[10px] sm:text-xs tracking-[0.25em] text-[#B5A898] uppercase block mb-4">
            THE JOURNAL
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-brand-brown font-normal leading-snug max-w-3xl">
            The Pieach Journal is our space for architectural discourse a collective archive of the stories behind the structures.
          </h2>
          <div className="w-16 h-[1px] bg-brand-gold my-8" />
        </div>
      </section>

      {/* 5. Bottom CTA Section */}
      <CTASection />

    </div>
  );
}

export default function BlogPageClient({ initialPosts = [], initialCategories = [] }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white pt-20" />}>
      <BlogContent initialPosts={initialPosts} initialCategories={initialCategories} />
    </Suspense>
  );
}
