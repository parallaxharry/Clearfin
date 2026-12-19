import { getCoverageCardLookup } from "@/lib/cardDetail";
import { getAllCoverage } from "@/lib/coverageFiles";
import { formatCheckedDate, freshness, TRAVEL_SITUATIONS, type LabelValue, type TripBlock, type TravelSituation } from "@/lib/coverageModel";

/** Everything the client-side trip planner needs for one card. No certificate text beyond these numbers. */
export interface PlannerCard {
  slug: string;
  cardId: string;
  name: string;
  issuer: string;
  img: string;
  bankUrl: string;
  annualFee: number;
  stale: boolean;
  checked: string;
  certificateUrl: string;
  certificateTitle: string;
  trip: TripBlock;
  /** Travel coverages listed in the card's file, and whether each is included. */
  travel: { slug: TravelSituation; included: boolean }[];
  /** First claims phone for emergency medical and each included travel coverage. */
  phones: Partial<Record<"emergency-medical" | TravelSituation, LabelValue>>;
}

export async function getPlannerCards(now: Date = new Date()): Promise<PlannerCard[]> {
  const out: PlannerCard[] = [];
  const lookup = await getCoverageCardLookup();
  for (const file of getAllCoverage()) {
    if (!file.trip) continue;
    const card = lookup(file.cardId);
    if (!card) continue;
    const phones: PlannerCard["phones"] = {};
    for (const slug of ["emergency-medical", ...TRAVEL_SITUATIONS] as const) {
      const entry = file.coverages[slug];
      if (entry?.status === "included" && entry.claims.phone[0]) phones[slug] = entry.claims.phone[0];
    }
    out.push({
      slug: file.slug,
      cardId: card.id,
      name: card.name,
      issuer: card.issuer,
      img: card.img,
      bankUrl: card.bankUrl,
      annualFee: card.annualFee,
      stale: freshness(file.checkedAt, now).stale,
      checked: formatCheckedDate(file.checkedAt),
      certificateUrl: file.certificate.url,
      certificateTitle: file.certificate.title,
      trip: file.trip,
      travel: TRAVEL_SITUATIONS.filter((s) => file.coverages[s]).map((s) => ({ slug: s, included: file.coverages[s]!.status === "included" })),
      phones,
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
