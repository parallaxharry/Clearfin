import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import SeoLayout from "@/components/SeoLayout";
import TripPlanner from "@/components/coverage/TripPlanner";
import styles from "@/components/coverage/coverage.module.css";
import { getCoverageCardLookup } from "@/lib/cardDetail";
import { getAllCoverage, getCoverageBySlug } from "@/lib/coverageFiles";
import { formatCheckedDate, SITUATIONS } from "@/lib/coverageModel";
import { getPlannerCards } from "@/lib/coveragePlanner";

export const revalidate = 300;

type Params = { card: string };

export function generateStaticParams(): Params[] {
  return getAllCoverage().map((file) => ({ card: file.slug }));
}

async function load(params: Promise<Params>) {
  const { card: slug } = await params;
  if (slug !== slug.toLowerCase()) permanentRedirect(`/coverage/${slug.toLowerCase()}`);
  const file = getCoverageBySlug(slug);
  if (!file) notFound();
  const lookup = await getCoverageCardLookup();
  const card = lookup(file.cardId);
  if (!card) notFound();
  return { file, card };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { file, card } = await load(params);
  return {
    title: `${card.name} insurance coverage: what's included and how to claim | ClearFin`,
    description: `Every insurance coverage on the ${card.name}, checked against the issuer's certificate: travel medical, delays, baggage, rental car, phone and purchases.`,
    alternates: { canonical: `/coverage/${file.slug}` },
  };
}

export default async function CoverageCardHub({ params }: { params: Promise<Params> }) {
  const { file, card } = await load(params);
  const listed = SITUATIONS.filter((s) => file.coverages[s.slug]);
  const included = listed.filter((s) => file.coverages[s.slug]?.status === "included");
  const plannerCards = file.trip ? await getPlannerCards() : [];

  return (
    <SeoLayout
      eyebrow="ClearFin coverage checker"
      title={`${card.name} insurance coverage`}
      subtitle={`${included.length} of the ${listed.length} coverages ClearFin checks are included. Pick your situation to check the conditions and see how to claim.`}
      breadcrumb={[
        { label: "Home", href: "/" },
        { label: "Coverage checker", href: "/coverage" },
        { label: card.name, href: `/coverage/${file.slug}` },
      ]}
      lastUpdated={formatCheckedDate(file.checkedAt)}
      heroImage={card.img}
      heroImageAlt={card.name}
    >
      <h2>Pick your situation</h2>
      <ul className={styles.hubList}>
        {listed.map((s) => {
          const entry = file.coverages[s.slug]!;
          return (
            <li key={s.slug}>
              <Link href={`/coverage/${file.slug}/${s.slug}`} className={styles.hubItem}>
                <span className={`${styles.hubTag} ${entry.status === "included" ? styles.hubYes : styles.hubNo}`}>
                  {entry.status === "included" ? "Included" : "Not included"}
                </span>
                <strong>{s.name}</strong>
                {entry.status === "included" ? <p>{entry.summary}</p> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {file.trip ? (
        <>
          <h2>Planning a trip? Check how much of it the {card.name} covers</h2>
          <TripPlanner cards={plannerCards} initialSlug={file.slug} />
          <p><Link href="/coverage/trip-planner">Compare with other cards in the trip planner →</Link></p>
        </>
      ) : null}
      <h2>Source</h2>
      <p className={styles.source}>
        <a href={file.certificate.url} target="_blank" rel="noopener noreferrer">{file.certificate.title}</a>, {file.certificate.version}.
        {" "}Checked by ClearFin on {formatCheckedDate(file.checkedAt)}. The insurance certificate decides coverage.
      </p>
      <p><Link href={`/credit-cards/${encodeURIComponent(card.id)}`}>Full {card.name} review →</Link></p>
    </SeoLayout>
  );
}
