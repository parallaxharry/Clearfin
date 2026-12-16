import type { Metadata } from "next";
import SeoLayout from "@/components/SeoLayout";
import CoverageStart from "@/components/coverage/CoverageStart";
import { getCard } from "@/lib/cardDetail";
import { getAllCoverage } from "@/lib/coverageFiles";
import { SITUATIONS } from "@/lib/coverageModel";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Credit card insurance coverage checker for Canadian cards | ClearFin",
  description: "Check what your credit card's insurance covers: travel medical, flight and baggage delays, rental cars, phones and purchases. Answer a few questions and see how to claim.",
  alternates: { canonical: "/coverage" },
};

export default async function CoverageIndex() {
  const files = getAllCoverage();
  const cards = (await Promise.all(files.map(async (file) => ({ file, card: await getCard(file.cardId) }))))
    .filter((x) => x.card)
    .sort((a, b) => a.card!.name.localeCompare(b.card!.name));
  const situations = SITUATIONS.filter((s) => files.some((f) => f.coverages[s.slug]?.status === "included"));

  return (
    <SeoLayout
      eyebrow="ClearFin coverage checker"
      title="Check your credit card's insurance coverage"
      subtitle="Pick your card and what happened. Answer a few questions to see whether the certificate's conditions appear to be met, who to call and what to keep."
      breadcrumb={[{ label: "Home", href: "/" }, { label: "Coverage checker", href: "/coverage" }]}
      toc={false}
      plainHeader
      bottomCta={false}
      lastUpdated={new Date().toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" })}
    >
      <CoverageStart
        providers={Object.entries(
          cards.reduce<Record<string, { href: string; label: string; img?: string }[]>>((acc, { file, card }) => {
            (acc[card!.issuer] ??= []).push({ href: `/coverage/${file.slug}`, label: card!.name, img: card!.img || undefined });
            return acc;
          }, {}),
        )
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([name, items]) => ({ name, items }))}
        situations={situations.map((s) => ({ href: `/coverage/situation/${s.slug}`, label: s.name }))}
        showTrip={files.some((f) => f.trip)}
      />
      <p>ClearFin reads each card&rsquo;s insurance certificate and links it on every page. The certificate decides coverage.</p>
    </SeoLayout>
  );
}
