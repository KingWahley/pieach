// app/(public)/careers/[slug]/page.js
// A single template page is exported ("_"); .htaccess serves it for every
// /careers/<id>/ URL and the client loads live data from Supabase.
import CareerDetailClient from "./CareerDetailClient";

export function generateStaticParams() {
  return [{ slug: '_' }];
}

export const metadata = {
  title: "Careers | PIEACH Limited",
};

export default function CareerDetailsPage() {
  return <CareerDetailClient />;
}
