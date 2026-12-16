import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoLayout from "@/components/SeoLayout";
import CoverageAlternatives from "@/components/coverage/CoverageAlternatives";
import { getAllCoverage } from "@/lib/coverageFiles";
import { situationBySlug, SITUATIONS } from "@/lib/coverageModel";

export const revalidate = 300;

type Params = { situation: string };

const hasIncluded = (slug: string) => getAllCoverage().some((file) => file.coverages[slug as keyof typeof file.coverages]?.status === "included");

export function generateStaticParams(): Params[] {
  return SITUATIONS.filter((s) => hasIncluded(s.slug)).map((s) => ({ situation: s.slug }));
}

async function load(params: Promise<Params>) {
  const { situation: slug } = await params;
  const situation = situationBySlug(slug);
  if (!situation || !hasIncluded(situation.slug)) notFound();
  return situation;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const situation = await load(params);
  return {
    title: `Credit cards with ${situation.name.toLowerCase()} coverage in Canada | ClearFin`,
    description: `Canadian credit cards that include ${situation.name.toLowerCase()} coverage, checked against each insurance certificate, ordered by annual fee.`,
    alternates: { canonical: `/coverage/situation/${situation.slug}` },
  };
}

export default async function CoverageSituationHub({ params }: { params: Promise<Params> }) {
  const situation = await load(params);
  return (
    <SeoLayout
      eyebrow="ClearFin coverage checker"
      title={`Credit cards with ${situation.name.toLowerCase()} coverage in Canada`}
      subtitle="Every card here was checked against its issuer's insurance certificate. Open a card to check your situation and see how to claim."
      breadcrumb={[
        { label: "Home", href: "/" },
        { label: "Coverage checker", href: "/coverage" },
        { label: situation.name, href: `/coverage/situation/${situation.slug}` },
      ]}
      lastUpdated={new Date().toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" })}
    >
      <CoverageAlternatives situation={situation.slug} excludeSlug="" heading={`Cards that include ${situation.name.toLowerCase()} coverage`} />
    </SeoLayout>
  );
}
