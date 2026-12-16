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
  /** Exact numbers for the trip planner. Absent = card not in the planner. */
  trip?: TripBlock;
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

/* ---------- Trip planner ---------- */

export type CardRule = "none" | "full" | "partial" | { minShare: number };
export type PointsRule = "covered" | "taxes-on-card" | "not-covered" | "unclear";
/** How the trip must be paid for this coverage to apply. */
export interface PaymentTerms { card: CardRule; ownPoints: PointsRule; otherPoints: PointsRule }
export interface MedicalTrip {
  /** Dollars per person, or "unlimited" when the certificate sets no dollar maximum. */
  maxPerPerson: number | "unlimited";
  /** Ascending maxAge. Older than the last band → 0 days. */
  daysByAge: { maxAge: number; days: number }[];
  longerTrips: "first-days-only" | "not-covered";
  payment: PaymentTerms;
  conditions: string[];
  topUpPhone?: string;
  refs: string;
}
export interface TripLimit {
  /** null: the certificate sets no per-person dollar maximum. */
  perPerson: number | null;
  /** Overall cap for everyone on the trip; null when the certificate sets none. */
  perTrip: number | null;
  payment: PaymentTerms;
  /** Only the part charged to the card (or own points) is paid back, so a partly-paid trip can't be priced. */
  cardPortionOnly?: boolean;
  refs: string;
}
export const TRAVEL_SITUATIONS = ["flight-delay", "baggage-delay", "lost-baggage", "hotel-burglary", "rental-car", "travel-accident"] as const;
export type TravelSituation = (typeof TRAVEL_SITUATIONS)[number];
export interface TripBlock {
  medical: MedicalTrip | null;
  cancellation: TripLimit | null;
  interruption: TripLimit | null;
  /** Only the cardmember, spouse and dependent children are insured. */
  familyOnly: boolean;
  /** Certificate doesn't say whether points moved to another program count. */
  transferUnclear?: boolean;
  otherTravel: Partial<Record<TravelSituation, { payment: PaymentTerms; refs: string }>>;
  refs: string;
}

export type PaidWith = "card" | "own-points" | "own-points-only" | "other-points" | "partly" | "other" | "not-booked";
export type PaymentCheck = "met" | "not-met" | "check";
export interface TripInput { paidWith: PaidWith; cost: number; travellers: number; allFamily: boolean; days: number; oldestAge: number }
export type PartStatus = "covered" | "partly" | "not-covered" | "not-included" | "payment-not-met" | "check" | "needs-cost" | "needs-days";
export interface LimitResult { status: PartStatus; amountCovered: number; shortBy: number }
export interface TripResult {
  medical: { status: PartStatus; daysCovered: number; maxPerPerson: number | "unlimited" | null };
  cancellation: LimitResult;
  interruption: LimitResult;
  otherTravel: { slug: TravelSituation; payment: PaymentCheck }[];
  familyNote: boolean;
  coversWholeTrip: boolean;
  coversAllMedicalDays: boolean;
}

function pointsCheck(rule: PointsRule, taxesOnCard: boolean | null): PaymentCheck {
  if (rule === "covered") return "met";
  if (rule === "not-covered") return "not-met";
  if (rule === "unclear") return "check";
  // taxes-on-card: null = we don't know where the taxes went
  return taxesOnCard === null ? "check" : taxesOnCard ? "met" : "not-met";
}

/** Whether the way the trip was paid meets one coverage's payment terms. */
export function checkPayment(terms: PaymentTerms, paidWith: PaidWith): PaymentCheck {
  if (terms.card === "none") return "met";
  switch (paidWith) {
    case "card":
    case "not-booked":
      return "met";
    case "partly":
      if (terms.card === "partial") return "met";
      return typeof terms.card === "object" ? "check" : "not-met";
    case "own-points":
      return pointsCheck(terms.ownPoints, true);
    case "own-points-only":
      return pointsCheck(terms.ownPoints, false);
    case "other-points":
      return pointsCheck(terms.otherPoints, null);
    default:
      return "not-met";
  }
}

function planLimit(limit: TripLimit | null, input: TripInput): LimitResult {
  const cost = Math.max(0, input.cost || 0);
  if (!limit) return { status: "not-included", amountCovered: 0, shortBy: cost };
  if (cost <= 0) return { status: "needs-cost", amountCovered: 0, shortBy: 0 };
  const pay = checkPayment(limit.payment, input.paidWith);
  if (pay === "not-met") return { status: "payment-not-met", amountCovered: 0, shortBy: cost };
  if (limit.cardPortionOnly && input.paidWith === "partly") return { status: "check", amountCovered: 0, shortBy: 0 };
  const travellers = Math.max(1, Math.floor(input.travellers || 1));
  const amountCovered = Math.min(cost, limit.perPerson === null ? Infinity : limit.perPerson * travellers, limit.perTrip ?? Infinity);
  const shortBy = cost - amountCovered;
  return { status: pay === "check" ? "check" : shortBy > 0 ? "partly" : "covered", amountCovered, shortBy };
}

/** Days and dollars a card's certificate covers for one trip. Pure. */
export function planTrip(trip: TripBlock, input: TripInput): TripResult {
  const med = trip.medical;
  let medical: TripResult["medical"];
  if (!med) {
    medical = { status: "not-included", daysCovered: 0, maxPerPerson: null };
  } else if (!(input.days > 0)) {
    medical = { status: "needs-days", daysCovered: 0, maxPerPerson: med.maxPerPerson };
  } else {
    const pay = checkPayment(med.payment, input.paidWith);
    const band = med.daysByAge.find((b) => input.oldestAge <= b.maxAge);
    const bandDays = band ? band.days : 0;
    let status: PartStatus;
    let daysCovered: number;
    if (pay === "not-met") [status, daysCovered] = ["payment-not-met", 0];
    else if (bandDays <= 0) [status, daysCovered] = ["not-covered", 0];
    else if (input.days <= bandDays) [status, daysCovered] = ["covered", input.days];
    else if (med.longerTrips === "first-days-only") [status, daysCovered] = ["partly", bandDays];
    else [status, daysCovered] = ["not-covered", 0];
    if (pay === "check" && status !== "not-covered") status = "check";
    medical = { status, daysCovered, maxPerPerson: med.maxPerPerson };
  }
  const cancellation = planLimit(trip.cancellation, input);
  const interruption = planLimit(trip.interruption, input);
  const otherTravel = TRAVEL_SITUATIONS.filter((slug) => trip.otherTravel?.[slug]).map((slug) => ({
    slug,
    payment: checkPayment(trip.otherTravel[slug]!.payment, input.paidWith),
  }));
  const coversAllMedicalDays = medical.status === "covered";
  return {
    medical,
    cancellation,
    interruption,
    otherTravel,
    familyNote: trip.familyOnly && !input.allFamily,
    coversAllMedicalDays,
    coversWholeTrip: coversAllMedicalDays && (!(input.cost > 0) || cancellation.status === "covered"),
  };
}

export function tripHeadline(daysCovered: number, days: number): string {
  return `Your card's certificate covers ${daysCovered} of ${days} days`;
}

/**
 * Cards whose certificate covers this trip if it's paid on that card.
 * Whole trip first; if none, all medical days; merit-ordered (fee, medical max, name). Never payout.
 */
export function recommendTrip<T extends { slug: string; name: string; annualFee: number; stale: boolean; trip: TripBlock }>(
  cards: T[],
  selectedSlug: string,
  input: TripInput,
  max = 3,
): { kind: "whole" | "medical" | "none"; cards: T[] } {
  const asCard: TripInput = { ...input, paidWith: "card" };
  const scored = cards
    .filter((c) => c.slug !== selectedSlug && !c.stale)
    .map((c) => ({ card: c, result: planTrip(c.trip, asCard), headlineLimit: c.trip.medical?.maxPerPerson === "unlimited" ? Infinity : c.trip.medical?.maxPerPerson, name: c.name, annualFee: c.annualFee }));
  for (const [kind, key] of [["whole", "coversWholeTrip"], ["medical", "coversAllMedicalDays"]] as const) {
    const fits = scored.filter((s) => s.result[key]);
    if (fits.length) return { kind, cards: rankAlternatives(fits, max).map((s) => s.card) };
  }
  return { kind: "none", cards: [] };
}
