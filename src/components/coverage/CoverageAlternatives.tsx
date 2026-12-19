import Link from "next/link";
import Image from "next/image";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import TrackedApplyLink from "@/components/TrackedApplyLink";
import { getCoverageCardLookup } from "@/lib/cardDetail";
import { getAllCoverage } from "@/lib/coverageFiles";
import { rankAlternatives, type SituationSlug } from "@/lib/coverageModel";
import styles from "./coverage.module.css";

export interface CoverageAlternative {
  slug: string;
  cardId: string;
  name: string;
  issuer: string;
  img: string;
  bankUrl: string;
  annualFee: number;
  headlineLimit?: number;
  summary: string;
}

/** Cards whose file includes this situation, merit-ordered (fee, then limit, then name). Never payout. */
export async function getAlternatives(situation: SituationSlug, excludeSlug: string, max?: number): Promise<CoverageAlternative[]> {
  const candidates: CoverageAlternative[] = [];
  const lookup = await getCoverageCardLookup();
  for (const file of getAllCoverage()) {
    const entry = file.coverages[situation];
    if (file.slug === excludeSlug || entry?.status !== "included") continue;
    const card = lookup(file.cardId);
    if (!card) continue;
    candidates.push({
      slug: file.slug, cardId: card.id, name: card.name, issuer: card.issuer, img: card.img, bankUrl: card.bankUrl,
      annualFee: card.annualFee, headlineLimit: entry.headlineLimit, summary: entry.summary,
    });
  }
  return rankAlternatives(candidates, max);
}

export default async function CoverageAlternatives({
  situation, excludeSlug, max, heading,
}: { situation: SituationSlug; excludeSlug: string; max?: number; heading: string }) {
  const cards = await getAlternatives(situation, excludeSlug, max);
  if (cards.length === 0) return null;
  return (
    <section className={styles.alts}>
      <h2>{heading}</h2>
      <p className={styles.altsNote}>Ordered by annual fee, then coverage limit. Never by what ClearFin earns.</p>
      <AffiliateDisclosure compact />
      <div className={styles.altGrid}>
        {cards.map((card) => (
          <div key={card.slug} className={styles.altCard}>
            {card.img ? <Image src={card.img} alt={card.name} width={240} height={152} className={styles.altImg} /> : null}
            <p className={styles.altName}>{card.name}</p>
            <p className={styles.altFee}>{card.annualFee === 0 ? "No annual fee" : `$${card.annualFee} annual fee`}</p>
            <p className={styles.altSummary}>{card.summary}</p>
            <Link href={`/coverage/${card.slug}/${situation}`} className={styles.altLink}>Check this card&rsquo;s conditions →</Link>
            <TrackedApplyLink cardId={card.cardId} href={card.bankUrl} issuer={card.issuer} className="seo-card-apply" />
          </div>
        ))}
      </div>
    </section>
  );
}
