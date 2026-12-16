/*
 * Card coverage checker: the data model and the pure logic behind it.
 * Spec: docs/superpowers/specs/2026-12-15-card-coverage-checker-design.md
 * No imports, so node --test can load it directly.
 */

export type SituationSlug =
  | "emergency-medical" | "trip-cancellation" | "trip-interruption" | "flight-delay"
  | "baggage-delay" | "lost-baggage" | "rental-car" | "mobile-device" | "purchase-protection"
  | "extended-warranty" | "hotel-burglary" | "travel-accident";

export const SITUATIONS: ReadonlyArray<{ slug: SituationSlug; name: string }> = [
  { slug: "emergency-medical", name: "Emergency medical while travelling" },
  { slug: "trip-cancellation", name: "Trip cancellation" },
  { slug: "trip-interruption", name: "Trip interruption" },
  { slug: "flight-delay", name: "Flight delay" },
  { slug: "baggage-delay", name: "Delayed baggage" },
  { slug: "lost-baggage", name: "Lost or stolen baggage" },
  { slug: "rental-car", name: "Rental car damage and theft" },
  { slug: "mobile-device", name: "Phone and mobile device" },
  { slug: "purchase-protection", name: "Purchase protection" },
  { slug: "extended-warranty", name: "Extended warranty" },
  { slug: "hotel-burglary", name: "Hotel or motel burglary" },
  { slug: "travel-accident", name: "Travel accident" },
];

export type OptionResult = "ok" | "check" | "fail";
export interface CoverageOption { label: string; result: OptionResult; why?: string }
export interface CoverageQuestion { id: string; ask: string; options: CoverageOption[] }
export interface LabelValue { label: string; value: string }
export interface IncludedCoverage {
  status: "included";
  summary: string;
  /** Single per-claim or per-trip maximum in CAD, used only for ranking. */
  headlineLimit?: number;
  limits: LabelValue[];
  waitingPeriod?: string;
  whoIsCovered: string;
  questions: CoverageQuestion[];
  exclusions: string[];
  claims: { phone: LabelValue[]; reportWithin: string; keep: string[] };
  refs: string;
}
export interface NotIncludedCoverage { status: "not-included"; refs: string }
export type CoverageEntry = IncludedCoverage | NotIncludedCoverage;
export interface CoverageFile {
  slug: string;
  cardId: string;
  /** YYYY-MM-DD, the day the certificate was read. */
  checkedAt: string;
  certificate: { url: string; title: string; version: string; insurer: string; quebecUrl: string | null };
  coverages: Partial<Record<SituationSlug, CoverageEntry>>;
}

export type Verdict = { result: "met" | "fail" | "check" | "incomplete"; reasons: string[] };

export const COPY = {
  met: "Conditions appear to be met",
  fail: "Not covered",
  check: "Check this",
  stale: "Being rechecked",
  incomplete: "Answer the questions above to see the result.",
  footer: "The insurance certificate decides coverage. Read it or call the number below before you spend money.",
  quebec: "Quebec residents are covered under a different certificate with different terms. Read it before relying on this page.",
} as const;

/** Combine answers (question id → option index). Any fail wins, then any check. */
export function evaluateAnswers(questions: CoverageQuestion[], answers: Record<string, number>): Verdict {
  const chosen: CoverageOption[] = [];
  for (const question of questions) {
    const option = question.options[answers[question.id]];
    if (!option) return { result: "incomplete", reasons: [] };
    chosen.push(option);
  }
  for (const result of ["fail", "check"] as const) {
    const hits = chosen.filter((option) => option.result === result);
    if (hits.length) return { result, reasons: hits.map((option) => option.why ?? "") };
  }
  return { result: "met", reasons: [] };
}

export const STALE_AFTER_MONTHS = 12;

/** Whole calendar months since checkedAt (YYYY-MM-DD); stale at 12 or more. */
export function freshness(checkedAt: string, now: Date): { stale: boolean; ageMonths: number } {
  const [year, month, day] = checkedAt.split("-").map(Number);
  let ageMonths = (now.getUTCFullYear() - year) * 12 + (now.getUTCMonth() + 1 - month);
  if (now.getUTCDate() < day) ageMonths -= 1;
  return { stale: ageMonths >= STALE_AFTER_MONTHS, ageMonths };
}

/** Merit order only: annual fee asc, headline limit desc (missing last), name. Never payout. */
export function rankAlternatives<T extends { name: string; annualFee: number; headlineLimit?: number }>(
  cards: T[],
  max?: number,
): T[] {
  const sorted = [...cards].sort(
    (a, b) =>
      a.annualFee - b.annualFee ||
      (b.headlineLimit ?? -1) - (a.headlineLimit ?? -1) ||
      a.name.localeCompare(b.name),
  );
  return max === undefined ? sorted : sorted.slice(0, max);
}

export function situationBySlug(slug: string): { slug: SituationSlug; name: string } | null {
  return SITUATIONS.find((situation) => situation.slug === slug) ?? null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-05" → "5 December 2026" (no timezone shifts). */
export function formatCheckedDate(checkedAt: string): string {
  const [year, month, day] = checkedAt.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** Card-page insurance list built from a coverage file: included situations only, in SITUATIONS order. */
export function insuranceItemsFromCoverage(file: Pick<CoverageFile, "coverages">): { title: string; description: string }[] {
  return SITUATIONS.flatMap((situation) => {
    const entry = file.coverages[situation.slug];
    return entry?.status === "included" ? [{ title: situation.name, description: entry.summary }] : [];
  });
}
