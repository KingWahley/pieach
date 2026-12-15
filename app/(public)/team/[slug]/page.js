// app/(public)/team/[slug]/page.js
// A single template page is exported ("_"); .htaccess serves it for every
// /team/<slug>/ URL and the client loads live data from Supabase.
import TeamDetailClient from "./TeamDetailClient";

export function generateStaticParams() {
  return [{ slug: '_' }];
}

export const metadata = {
  title: "Our Team | PIEACH Limited",
};

export default function TeamMemberDetailsPage() {
  return <TeamDetailClient />;
}
