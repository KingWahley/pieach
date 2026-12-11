'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase/client';
import OurTeamSection from '@/components/sections/OurTeamSection';
import TeamValuesSection from '@/components/sections/TeamValuesSection';
import CTASection from '@/components/sections/CTASection';

const DETAIL_VALUES = [
  {
    title: "Creativity",
    description: "Relentless dedication to find unique solutions for every site and brief.",
    icon: (
      <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
      </svg>
    )
  },
  {
    title: "Sustainability",
    description: "Design that honors the planet and ensures the longevity of the built form.",
    icon: (
      <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M5.25 5.25l13.5 13.5" />
      </svg>
    )
  },
  {
    title: "Collaboration",
    description: "The shared intelligence of our multi-disciplinary team defines our success.",
    icon: (
      <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493" />
      </svg>
    )
  },
  {
    title: "Innovation",
    description: "Leveraging technology to push the boundaries of what is possible in construction.",
    icon: (
      <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a3 3 0 10-3-3H12" />
      </svg>
    )
  },
  {
    title: "Integrity",
    description: "Ethical practice and honest communication are the pillars of our relationships.",
    icon: (
      <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
      </svg>
    )
  },
  {
    title: "Excellence",
    description: "A relentless pursuit of quality in every detail, from concept to handover.",
    icon: (
      <svg className="w-6 h-6 text-brand-gold" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499c.173-.435.792-.435.965 0l1.831 4.597" />
      </svg>
    )
  }
];

export default function TeamDetailClient({ initialMember, initialMembers = [] }) {
  const pathname = usePathname();
  const segments = (pathname || '').split('/').filter(Boolean);
  const urlSlug = segments[1] ? decodeURIComponent(segments[1]) : null;

  const [member, setMember] = useState(initialMember);
  const [allMembers, setAllMembers] = useState(initialMembers);
  const [loading, setLoading] = useState(!initialMember);

  useEffect(() => {
    if (!urlSlug || urlSlug === '_') return;
    if (initialMember && initialMember.slug === urlSlug) return;

    let active = true;
    setLoading(true);
    async function load() {
      try {
        const [{ data: m }, { data: list }] = await Promise.all([
          supabase.from('team').select('*').eq('slug', urlSlug).maybeSingle(),
          supabase.from('team').select('*').order('order_index'),
        ]);
        if (!active) return;
        const status = (m?.gender || 'active').toLowerCase();
        if (!m || status === 'archived' || status === 'inactive') {
          setMember(null);
        } else {
          setMember(m);
          document.title = `${m.name} | ${m.role} | PIEACH Limited`;
        }
        if (list) {
          setAllMembers(
            list
              .filter(item => {
                const s = (item.gender || 'active').toLowerCase();
                return s !== 'archived' && s !== 'inactive';
              })
              .map(item => ({
                ...item,
                bio: item.bio || [],
                qualifications: item.qualifications || [],
              }))
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [urlSlug, initialMember]);

  if (loading) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center">
        <p className="font-sans text-xs uppercase tracking-widest text-neutral-400">Loading team member...</p>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="bg-white text-neutral-900 pt-36 pb-24 text-center px-4">
        <h1 className="font-serif text-3xl text-brand-brown mb-4">Team Member Not Found</h1>
        <Link href="/team" className="text-xs font-bold uppercase tracking-widest text-brand-gold hover:underline">
          Back to Team
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white text-neutral-900 pt-32">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-20">

        <div className="mb-10">
          <Link
            href="/team"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-brand-gold transition duration-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to Team
          </Link>
        </div>

        <header className="border-b border-neutral-100 pb-6 mb-12">
          <span className="font-sans font-bold text-xs uppercase tracking-[0.25em] text-brand-gold mb-3 block">
            {member.role}
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-5xl lg:text-6xl text-neutral-950 tracking-tight leading-none uppercase">
            {member.name}
          </h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-20">
          <div className="lg:col-span-5 relative aspect-[3/4] rounded-sm overflow-hidden bg-neutral-100 shadow-lg border border-neutral-200/50">
            <Image
              src={member.image}
              alt={member.name}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              priority
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <span className="text-brand-gold font-serif text-2xl tracking-[0.3em] block">•••</span>
            {(member.bio || []).map((paragraph, idx) => (
              <p
                key={idx}
                className="font-sans text-neutral-600 text-sm sm:text-base leading-relaxed font-light"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="border-t border-neutral-200/80 pt-10 pb-4">
          <span className="font-sans font-bold text-xs uppercase tracking-[0.25em] text-brand-gold mb-8 block">
            Qualifications
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-5">
            {(member.qualifications || []).map((q, idx) => (
              <div key={idx} className="border-l-2 border-brand-gold pl-4 py-1">
                <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-neutral-900 leading-snug">
                  {q.title}
                </h4>
                <span className="font-sans text-[11px] text-neutral-500 font-light block mt-1">
                  {q.detail}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      <OurTeamSection excludeSlug={member.slug} title="Other Team Members" members={allMembers} />
      <TeamValuesSection values={DETAIL_VALUES} title="Core Values" />
      <CTASection />

    </div>
  );
}
