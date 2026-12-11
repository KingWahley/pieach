'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase/client';
import ProjectDetailsHeroSection from '@/components/sections/ProjectDetailsHeroSection';
import TeamQuoteSection from '@/components/sections/TeamQuoteSection';
import CTASection from '@/components/sections/CTASection';
import DescriptionCollapse from '@/components/projects/DescriptionCollapse';
import { ProjectGalleryWithLightbox } from '@/components/projects/ProjectLightbox';
import { formatProjectStatus, normalizeProjectCategories } from '@/data/projectOptions';

function pickRelated(project, allProjects) {
  return (allProjects || []).filter((p) => {
    if (p.slug === project.slug) return false;
    if (p.groups && p.groups.some(g => project.groups && project.groups.includes(g))) {
      return true;
    }
    const cat1 = (project.category || '').toLowerCase();
    const cat2 = (p.category || '').toLowerCase();
    if (cat1.includes('residential') && cat2.includes('residential')) return true;
    if (cat1.includes('commercial') && cat2.includes('commercial')) return true;
    if (cat1.includes('hospitality') && cat2.includes('hospitality')) return true;
    if (cat1.includes('planning') && cat2.includes('planning')) return true;
    if (cat1.includes('sustainable') && cat2.includes('sustainable')) return true;
    return false;
  }).slice(0, 3);
}

export default function ProjectDetailClient({ initialProject, initialRelated = [] }) {
  const pathname = usePathname();
  const segments = (pathname || '').split('/').filter(Boolean);
  const urlSlug = segments[1] ? decodeURIComponent(segments[1]) : null;

  const [project, setProject] = useState(initialProject);
  const [related, setRelated] = useState(initialRelated);
  const [loading, setLoading] = useState(!initialProject);

  useEffect(() => {
    if (!urlSlug || urlSlug === '_') return;
    if (initialProject && initialProject.slug === urlSlug) return;

    let active = true;
    setLoading(true);
    async function load() {
      try {
        const { data: proj } = await supabase
          .from('projects')
          .select('*')
          .eq('slug', urlSlug)
          .maybeSingle();
        if (!active) return;
        setProject(proj || null);
        if (proj) {
          if (proj.title) document.title = `${proj.title} | PIEACH Projects`;
          const { data: all } = await supabase
            .from('projects')
            .select('*')
            .neq('status', 'Draft')
            .neq('slug', proj.slug);
          if (active) setRelated(pickRelated(proj, all || []));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [urlSlug, initialProject]);

  if (loading) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center">
        <p className="font-sans text-xs uppercase tracking-widest text-neutral-400">Loading project...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center px-4">
        <h1 className="font-serif text-3xl text-brand-brown mb-4">Project Not Found</h1>
        <Link href="/projects" className="text-xs font-bold uppercase tracking-widest text-brand-gold hover:underline">
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white text-neutral-900">

      {/* 1. Hero Banner Section */}
      <ProjectDetailsHeroSection
        title={project.title}
        category={normalizeProjectCategories(project.category)}
        location={project.location}
        image={project.image}
      />

      {/* 2. Project Overview Section */}
      <section className="bg-brand-brown text-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            <div className="lg:col-span-4">
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight uppercase">
                PROJECT<br />OVERVIEW
              </h2>
            </div>

            <div className="lg:col-span-8">
              <DescriptionCollapse html={project.description} />
              <div className="w-full h-[1px] bg-white/20 mb-12" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-y-12 gap-x-8">
                {[
                  { label: 'PROJECT TYPE', value: normalizeProjectCategories(project.category || project.specs?.projectType) },
                  { label: 'STATUS', value: formatProjectStatus(project.specs?.status || project.status) },
                  { label: 'SITE AREA', value: project.specs?.siteArea },
                  { label: 'LEAD ARCHITECT', value: project.specs?.leadArchitect },
                  { label: 'BUILT AREA', value: project.specs?.builtArea },
                  { label: 'SERVICES', value: project.specs?.services, isServices: true }
                ].filter(item => item.value && item.value !== 'N/A' && item.value.trim() !== '').map((item, idx) => (
                  <div key={idx}>
                    <span className="font-sans font-bold text-[11px] tracking-[0.2em] text-brand-gold uppercase block mb-3">{item.label}</span>
                    {item.isServices ? (
                      <span className="font-serif text-lg sm:text-xl text-white font-medium block leading-snug">
                        {item.value.split(',').map((service, i, arr) => (
                          <span key={i} className="block">
                            {service.trim()}{i < arr.length - 1 ? ',' : ''}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="font-serif text-lg sm:text-xl text-white font-medium block leading-snug">{item.value}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3.5 Custom Description Sections */}
      {((project.specs?.additionalFields) || (project.additionalFields)) &&
       (((project.specs?.additionalFields) || (project.additionalFields)).length > 0) && (
        <section className="py-20 lg:py-24 bg-[#fafafa] text-neutral-900 border-b border-neutral-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-16">
              {((project.specs?.additionalFields) || (project.additionalFields)).map((field, idx) => (
                <div key={field.id || idx} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4">
                    <h3 className="font-serif text-2xl font-bold uppercase tracking-tight text-neutral-950">
                      {field.title}
                    </h3>
                  </div>
                  <div className="lg:col-span-8">
                    <div className="font-sans text-neutral-600 text-sm leading-relaxed max-w-3xl custom-rich-text-light" dangerouslySetInnerHTML={{ __html: field.body || '' }} />
                  </div>
                </div>
              ))}
            </div>
            <style>{`
              .custom-rich-text-light p { margin: 0 0 1em; }
              .custom-rich-text-light h3 { font-size: 1rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #111; margin: 1.5em 0 0.5em; }
              .custom-rich-text-light b, .custom-rich-text-light strong { font-weight: 700; color: #111; }
              .custom-rich-text-light i, .custom-rich-text-light em { font-style: italic; }
              .custom-rich-text-light u { text-decoration: underline; text-underline-offset: 3px; }
              .custom-rich-text-light ul { list-style: disc; padding-left: 1.4em; margin: 0.5em 0 1em; }
              .custom-rich-text-light ol { list-style: decimal; padding-left: 1.4em; margin: 0.5em 0 1em; }
              .custom-rich-text-light li { margin: 0.3em 0; }
              .custom-rich-text-light *, .custom-rich-text-light span, .custom-rich-text-light div { background-color: transparent !important; background: transparent !important; }
            `}</style>
          </div>
        </section>
      )}

      {/* 3. Project Gallery Section */}
      <section className="py-20 lg:py-24 bg-white text-neutral-900 border-b border-neutral-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mb-12">
            <span className="font-sans font-bold text-xs uppercase tracking-[0.25em] text-brand-gold mb-3 block">
              TECHNICAL VISUALISATIONS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-neutral-950 tracking-tight leading-none uppercase">
              Project Gallery
            </h2>
          </div>

          <ProjectGalleryWithLightbox gallery={project.gallery} title={project.title} />

          <div className="mt-16 text-center">
            <Link
              href="/projects"
              className="inline-flex items-center justify-center bg-brand-brown hover:bg-brand-gold hover:text-brand-navy text-white text-xs font-bold uppercase tracking-widest px-8 py-4 transition duration-300 shadow-md rounded-sm active:scale-95"
            >
              View All Projects
            </Link>
          </div>

        </div>
      </section>

      {/* 4. Related Projects Section */}
      {related.length > 0 && (
        <section className="py-20 lg:py-24 bg-[#fafafa] text-neutral-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="flex justify-between items-end mb-12">
              <h2 className="font-serif text-3xl sm:text-4xl text-neutral-950 tracking-tight leading-none uppercase">
                Related Projects
              </h2>
              <Link
                href="/projects"
                className="font-sans font-bold text-xs uppercase tracking-widest text-brand-gold hover:text-brand-gold-hover transition duration-200"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {related.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="group flex flex-col justify-between border border-neutral-200/40 bg-white rounded-sm overflow-hidden shadow-sm hover:shadow-lg transition duration-300 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100 cursor-pointer">
                    <div className="absolute inset-0 zoom-effect">
                      <Image
                        src={proj.image}
                        alt={proj.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        loading="lazy"
                        className="object-cover object-top cursor-pointer"
                      />
                    </div>
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition duration-300" />
                  </div>

                  <div className="p-6">
                    <span className="font-sans font-bold text-[9px] tracking-widest text-brand-gold uppercase block mb-1">
                      {proj.category}
                    </span>
                    <h3 className="font-sans font-bold text-sm text-neutral-900 uppercase tracking-wide leading-snug">
                      {proj.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>

          </div>
        </section>
      )}

      <TeamQuoteSection />
      <CTASection />

    </div>
  );
}
