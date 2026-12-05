import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PoliciesPage } from "@/components/site";

// Privacy, refund, terms and shipping policies. The page reads which one to show from the address.
const POLICIES: Record<string, string> = {
  "privacy-policy": "Privacy Policy",
  "refund-policy": "Refund Policy",
  "terms-of-service": "Terms of Service",
  "shipping-policy": "Shipping Policy",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Kivart — ${POLICIES[slug] ?? "Policies"}` };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!POLICIES[slug]) notFound();
  return <PoliciesPage />;
}
