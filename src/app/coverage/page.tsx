import type { Metadata } from "next";
import Link from "next/link";
import SeoLayout from "@/components/SeoLayout";
import styles from "@/components/coverage/coverage.module.css";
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
      lastUpdated={new Date().toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" })}
    >
      <p className={styles.planCta}>
        <span>Planning a trip? See how many days and dollars your card&rsquo;s insurance covers.</span>
        <Link href="/coverage/trip-planner">Check my trip →</Link>
      </p>
      <h2>Pick your card</h2>
      <ul className={styles.hubList}>
        {cards.map(({ file, card }) => (
          <li key={file.slug}><Link href={`/coverage/${file.slug}`} className={styles.hubItem}><strong>{card!.name}</strong></Link></li>
        ))}
      </ul>
      <h2>Or pick what happened</h2>
      <ul className={styles.hubList}>
        {situations.map((s) => (
          <li key={s.slug}><Link href={`/coverage/situation/${s.slug}`} className={styles.hubItem}>{s.name}</Link></li>
        ))}
      </ul>
      <p>ClearFin reads each card&rsquo;s insurance certificate and links it on every page. The certificate decides coverage.</p>
    </SeoLayout>
  );
}
