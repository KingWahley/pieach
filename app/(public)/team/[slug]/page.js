// app/(public)/team/[slug]/page.js
import { createServerClient } from "@/lib/supabase/server";
import TeamDetailClient from "./TeamDetailClient";

export async function generateStaticParams() {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('team')
    .select('slug');

  const params = (data || []).map((member) => ({
    slug: member.slug,
  }));
  params.push({ slug: '_' });
  return params;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return { title: "Our Team | PIEACH Limited" };
  }
  const supabase = createServerClient();
  const { data: member } = await supabase
    .from('team')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!member) {
    return { title: "Team Member Not Found" };
  }

  return {
    title: `${member.name} | ${member.role} | PIEACH Limited`,
    description: `${member.name} is the ${member.role} at PIEACH Limited, leading premium architectural designs in West Africa.`,
  };
}

export default async function TeamMemberDetailsPage({ params }) {
  const { slug } = await params;
  if (slug === '_') {
    return <TeamDetailClient initialMember={null} initialMembers={[]} />;
  }

  const supabase = createServerClient();
  const { data: member } = await supabase
    .from('team')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  const memberStatus = (member?.gender || 'active').toLowerCase();
  if (!member || memberStatus === 'archived' || memberStatus === 'inactive') {
    return <TeamDetailClient initialMember={null} initialMembers={[]} />;
  }

  const { data: allMembers } = await supabase
    .from('team')
    .select('*')
    .order('order_index');

  const formattedMembers = (allMembers || [])
    .filter(m => {
      const status = (m.gender || 'active').toLowerCase();
      return status !== 'archived' && status !== 'inactive';
    })
    .map(m => ({
      ...m,
      bio: m.bio || [],
      qualifications: m.qualifications || []
    }));

  return <TeamDetailClient initialMember={member} initialMembers={formattedMembers} />;
}
