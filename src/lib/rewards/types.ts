/*
 * The shared rewards engine. Card rules live in content/rewards/<card-id>.json,
 * one file per card, each checked against the issuer's own terms (see sources).
 * Every tool (calculator, compare, grocery finder, two-card, Costco) scores
 * cards through engine.ts so they always agree. Results are merit-ordered:
 * nothing here knows about affiliate payouts, and nothing may.
 */

export type Category =
  | "grocery" | "dining" | "gas" | "travel" | "transit" | "drugstore"
  | "recurring" | "entertainment" | "online" | "other";

export const CATEGORIES: Category[] = [
  "grocery", "dining", "gas", "travel", "transit", "drugstore", "recurring", "entertainment", "online", "other",
];

export type Network = "visa" | "mastercard" | "amex";

/** One earn rule. Exactly one of percent / points, and one of categories / stores / choose. */
export interface EarnRule {
  /** Cash back percent, e.g. 3 for 3%. */
  percent?: number;
  /** Points per dollar; valued with the card's pointValueCents. */
  points?: number;
  /** Categories this rate applies to; "all" means every purchase. */
  categories?: (Category | "all")[];
  /** Applies only to purchases at these stores (ids from stores.ts). */
  stores?: string[];
  /** The cardholder picks this many categories from `from` (e.g. Tangerine). */
  choose?: number;
  from?: Category[];
  /** Stores the issuer does not count in this rule's categories (e.g. Walmart for many grocery bonuses). */
  excludeStores?: string[];
  /** One spending cap shared by everything this rule covers; after it, purchases fall to the next best rule. */
  cap?: { spend: number; per: "month" | "year" };
  /** Rules on the same card with the same pool name share one cap (each states the same cap). */
  pool?: string;
  note?: string;
}

export interface CardRules {
  id: string;
  name: string;
  issuer: string;
  network: Network;
  reward: "cash" | "points";
  /** Cash value of one point, in cents (required when reward is "points"). */
  pointValueCents?: number;
  /** Display the redemption assumption beside dollar estimates. */
  valuation?: string;
  /** When all purchases count toward the annual bonus threshold. */
  accountCap?: number;
  /** Published standard primary-card fee, applied on the issuer's effective date. */
  nextFee?: { effective: string; annual: number };
  /** Dollars per year; quebec when the Quebec fee differs. */
  fee: { annual: number; quebec?: number };
  earn: EarnRule[];
  /** Where each fact was checked: issuer pages or terms PDFs, with the date. */
  sources: { url: string; checked: string }[];
  notes?: string;
}

/** One budget line: dollars per year in a category, optionally at one store. */
export interface SpendLine {
  category: Category;
  annual: number;
  store?: string;
}

export interface Allocation {
  /** Index into the spend lines. */
  line: number;
  card: string;
  /** Dollars of this line paid with `card` at `bps`. */
  spend: number;
  bps: number;
  /** Dollars earned, unrounded. */
  reward: number;
}

export interface SetResult {
  ids: string[];
  /** Dollars, rounded to the cent once per set. */
  gross: number;
  fee: number;
  net: number;
  lines: Allocation[];
  /** Line indexes no card in the set can pay for (the store does not take their network). */
  unpaid: number[];
  /** Categories picked for each card that has a choose rule. */
  choices: Record<string, Category[]>;
}
