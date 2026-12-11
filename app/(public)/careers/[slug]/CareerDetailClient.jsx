'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import CareerDetailsHeroSection from '@/components/sections/CareerDetailsHeroSection';
import ApplicationForm from '@/components/sections/ApplicationForm';
import CTASection from '@/components/sections/CTASection';

const REQUIRED_SKILLS = [
  {
    iconType: "compass",
    title: "Education",
    description:
      "Bachelor's or Master's degree in Architecture from an accredited institution. A higher level of education, such as a Master's degree, is preferred.",
  },
  {
    iconType: "users",
    title: "Experience",
    description:
      "Minimum of 8 years of professional experience in architectural design and project management. This should include a proven track record of successfully completing architectural projects from conception to completion.",
  },
  {
    iconType: "badge",
    title: "Technical Skills",
    description:
      "Proficiency in architectural software such as AutoCAD, Revit, and other relevant design and visualization tools. Familiarity with building information modeling (BIM) is highly desirable.",
  },
  {
    iconType: "compass",
    title: "Leadership and Management",
    description:
      "Strong leadership skills and the ability to effectively lead and manage architectural projects. Experience in coordinating with clients, design teams, and contractors to ensure project success and client satisfaction.",
  },
  {
    iconType: "users",
    title: "Design Portfolio",
    description:
      "Excellent communication skills, both verbal and written, with the ability to effectively communicate design concepts and ideas. A collaborative mindset and the ability to work effectively within a team environment.",
  },
  {
    iconType: "badge",
    title: "Knowledge of Building Codes and Regulations",
    description:
      "A solid understanding of local building codes, regulations, and industry standards to ensure compliance in architectural design and construction.",
  },
  {
    iconType: "compass",
    title: "Professional Certification",
    description:
      "Possession of relevant professional certifications, such as licensure from the appropriate architectural board, is preferred but not mandatory.",
  },
  {
    iconType: "users",
    title: "Continued Professional Development",
    description:
      "A commitment to ongoing professional development and staying updated with the latest trends, technologies, and advancements in the field of architecture.",
  },
];

export default function CareerDetailClient({ initialJob, initialRelated = [] }) {
  const pathname = usePathname();
  const segments = (pathname || '').split('/').filter(Boolean);
  const urlSlug = segments[1] ? decodeURIComponent(segments[1]) : null;

  const [job, setJob] = useState(initialJob);
  const [relatedJobs, setRelatedJobs] = useState(initialRelated);
  const [loading, setLoading] = useState(!initialJob);

  useEffect(() => {
    if (!urlSlug || urlSlug === '_') return;
    if (initialJob && initialJob.id === urlSlug) return;

    let active = true;
    setLoading(true);
    async function load() {
      try {
        const { data: found } = await supabase
          .from('vacancies')
          .select('*')
          .eq('id', urlSlug)
          .maybeSingle();
        if (!active) return;
        setJob(found || null);
        if (found) {
          if (found.title) document.title = `${found.title} | Careers | PIEACH Limited`;
          const { data: all } = await supabase
            .from('vacancies')
            .select('*')
            .eq('status', 'published')
            .neq('id', found.id);
          if (active) setRelatedJobs((all || []).slice(0, 2));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [urlSlug, initialJob]);

  if (loading) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center">
        <p className="font-sans text-xs uppercase tracking-widest text-neutral-400">Loading position...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center px-4">
        <h1 className="font-serif text-3xl text-brand-brown mb-4">Position Not Found</h1>
        <Link href="/careers" className="text-xs font-bold uppercase tracking-widest text-brand-gold hover:underline">
          Back to Careers
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white text-neutral-900">
      <CareerDetailsHeroSection
        title={job.title}
        location={job.location}
        type={job.type}
        requirements={(job.description || '').slice(0, 150) + "..."}
      />

      <section className="bg-[#FAF8F5] py-12 border-b border-neutral-200 text-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border border-brand-brown/15 p-8 md:p-10 bg-white">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
              <div className="lg:col-span-4">
                <span className="font-serif text-2xl sm:text-3xl text-brand-brown font-normal uppercase tracking-wide block">
                  ROLE DESCRIPTION
                </span>
              </div>
              <div className="lg:col-span-8">
                <p className="font-sans text-neutral-600 text-sm sm:text-base leading-relaxed font-light max-w-4xl">
                  {job.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-white text-neutral-900 border-b border-neutral-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-4xl text-brand-gold font-medium uppercase tracking-wider">
              REQUIRED SKILLS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(job.skills && job.skills.length > 0 ? job.skills : REQUIRED_SKILLS).map((skill, index) => (
              <div
                key={index}
                className="border border-neutral-200 p-8 space-y-4 rounded-sm hover:border-brand-gold/60 transition duration-300 bg-neutral-50/10"
              >
                <div className="text-brand-gold">
                  {(!skill.iconType || skill.iconType === "compass") && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 4v4M8 19l4-11 4 11M6 21h2M16 21h2M9.5 15h5" />
                    </svg>
                  )}
                  {skill.iconType === "users" && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  )}
                  {skill.iconType === "badge" && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 10 21a3.745 3.745 0 0 1-3.296-1.043 3.746 3.746 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12z" />
                    </svg>
                  )}
                </div>

                <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-950">{skill.title}</h3>
                <p className="font-sans text-neutral-600 text-xs sm:text-sm leading-relaxed font-light">{skill.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="application-form" className="bg-[#0A0504] text-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-4xl text-white font-normal uppercase tracking-[0.08em] leading-none">
              JOIN THE STUDIO
            </h2>
          </div>
          <ApplicationForm vacancyId={job.id} roleTitle={job.title} />
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-white text-neutral-900 border-b border-neutral-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
            <div className="space-y-4">
              <span className="font-sans text-xs font-bold tracking-[0.25em] text-brand-gold uppercase block">IMPACT</span>
              <p className="font-sans text-neutral-800 text-sm leading-relaxed font-light">
                Lead landmark projects that define the future of the continent&apos;s urban fabric.
              </p>
            </div>
            <div className="space-y-4">
              <span className="font-sans text-xs font-bold tracking-[0.25em] text-brand-gold uppercase block">GROWTH</span>
              <p className="font-sans text-neutral-800 text-sm leading-relaxed font-light">
                Dedicated professional growth pathways and access to global design conferences.
              </p>
            </div>
            <div className="space-y-4">
              <span className="font-sans text-xs font-bold tracking-[0.25em] text-brand-gold uppercase block">INNOVATION</span>
              <p className="font-sans text-neutral-800 text-sm leading-relaxed font-light">
                Work within a culture that prioritizes R&amp;D and material exploration in every brief.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-[#fafafa] text-neutral-900 border-b border-neutral-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-left md:text-center">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-neutral-950 uppercase tracking-tight leading-none mb-16">
            Selection Journey
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 relative">
            <div className="absolute top-7 left-[10%] right-[10%] h-[1px] bg-neutral-200 z-0 hidden md:block" />
            {[
              { num: '01', label: 'Portfolio Review' },
              { num: '02', label: 'Technical Interview' },
              { num: '03', label: 'Design Task' },
              { num: '04', label: 'Principal Round' },
              { num: '05', label: 'Offer & Onboarding' },
            ].map((step) => (
              <div key={step.num} className="relative z-10 flex flex-row md:flex-col items-center md:items-center space-x-4 md:space-x-0 space-y-0 md:space-y-4">
                <div className="w-14 h-14 bg-brand-brown hover:bg-brand-gold text-white flex items-center justify-center font-serif text-lg font-bold rounded-sm shadow-md transition duration-300 shrink-0">
                  {step.num}
                </div>
                <span className="font-sans font-bold text-[10px] tracking-widest text-neutral-800 uppercase">
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-white text-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-left">
            <h2 className="font-serif text-[11px] font-bold tracking-[0.25em] text-neutral-900 uppercase">
              RELATED OPENINGS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedJobs.map((relatedJob) => {
              const city = relatedJob.location.split(",")[0]?.trim() || relatedJob.location;
              const cleanType = relatedJob.type.replace("-", " ");
              return (
                <Link
                  key={relatedJob.id}
                  href={`/careers/${relatedJob.id}`}
                  className="group flex items-center justify-between border border-neutral-200/80 p-8 rounded-none hover:border-[#c5a880]/60 transition duration-300 bg-white"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-sans text-lg font-medium text-neutral-950 transition duration-300 group-hover:text-brand-gold">
                      {relatedJob.title}
                    </h3>
                    <p className="font-sans text-sm text-neutral-500">
                      {city} | {cleanType}
                    </p>
                  </div>
                  <div className="text-neutral-950">
                    <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-white text-neutral-900 border-t border-neutral-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 relative">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-neutral-950 uppercase tracking-tight leading-none">
              Life Inside
            </h2>
            <div className="w-12 h-[2px] bg-brand-gold mx-auto mt-4" />
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden bg-neutral-100 shadow-sm border border-neutral-100">
                <img src="/assets/team/life inside/1.png" alt="Team designing model" className="absolute inset-0 w-full h-full object-cover transition duration-500" />
              </div>
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden bg-neutral-100 shadow-sm border border-neutral-100">
                <img src="/assets/team/life inside/2.png" alt="Team member smiling" className="absolute inset-0 w-full h-full object-cover transition duration-500" />
              </div>
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden bg-neutral-100 shadow-sm border border-neutral-100">
                <img src="/assets/team/life inside/3.png" alt="Architectural detailing physical model" className="absolute inset-0 w-full h-full object-cover transition duration-500" />
              </div>
            </div>

            <div className="relative aspect-[21/9] w-full rounded-sm overflow-hidden bg-neutral-100 shadow-sm border border-neutral-100">
              <img src="/assets/team/life inside/4.png" alt="Workspace team collaboration" className="absolute inset-0 w-full h-full object-cover transition duration-500" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-24 bg-[#fafafa] border-t border-neutral-100 text-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="bg-white p-8 sm:p-10 border border-neutral-200/50 border-l-4 border-l-brand-gold rounded-sm shadow-sm flex flex-col justify-between space-y-6">
              <div>
                <span className="font-serif text-3xl text-brand-gold/60 block leading-none mb-2">“</span>
                <blockquote className="font-serif italic text-base sm:text-lg text-neutral-700 leading-relaxed">
                  At PIEACH, I&apos;ve had the opportunity to lead major commercial builds in Lagos, shaping the cityscape and collaborating with top-tier consultants. The learning curve is steep but rewarding.
                </blockquote>
              </div>
              <cite className="font-sans font-bold text-xs uppercase tracking-wider text-neutral-900 not-italic">
                Arch. CHINEDU PATRICK NJOKU, Project Architect
              </cite>
            </div>

            <div className="bg-white p-8 sm:p-10 border border-neutral-200/50 border-l-4 border-l-brand-gold rounded-sm shadow-sm flex flex-col justify-between space-y-6">
              <div>
                <span className="font-serif text-3xl text-brand-gold/60 block leading-none mb-2">“</span>
                <blockquote className="font-serif italic text-base sm:text-lg text-neutral-700 leading-relaxed">
                  The focus on biophilic design and passive energy systems has allowed me to push the boundaries of sustainable architecture. Every project feels like a new research endeavor.
                </blockquote>
              </div>
              <cite className="font-sans font-bold text-xs uppercase tracking-wider text-neutral-900 not-italic">
                Arch. JADESOLA JOSEPHINE ADEKOYA, Project Architect
              </cite>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </div>
  );
}
