import { rankSets } from "@/lib/rewards/engine";
import type { CardRules, Category, SetResult, SpendLine } from "@/lib/rewards/types";

export const categories: { key: Category; label: string }[] = [
  { key: "grocery", label: "Groceries" },
  { key: "dining", label: "Dining" },
  { key: "gas", label: "Gas" },
  { key: "recurring", label: "Recurring bills" },
  { key: "other", label: "Other purchases" },
  { key: "travel", label: "Travel" },
];

export interface PairOptions {
  points?: boolean;
  amex: boolean;
  paid: boolean;
  quebec: boolean;
  /** Has a Costco membership (required for the CIBC Costco card). */
  costco: boolean;
  keep?: string;
}

// Simplii Financial does not offer its card to Quebec residents (carried over from the original tool).
const NOT_IN_QUEBEC = ["simplii-cashback"];

/** Monthly dollars per category (in categories order), every 1- and 2-card set ranked after fees. */
export function comparePairs(cards: CardRules[], monthly: number[], opts: PairOptions) {
  const allowed = cards.filter((c) =>
    (opts.points !== false || c.reward === "cash") &&
    (opts.amex || c.network !== "amex") &&
    (opts.paid || c.fee.annual === 0) &&
    (opts.costco || c.id !== "cibc-costco") &&
    !(opts.quebec && NOT_IN_QUEBEC.includes(c.id)));
  const keep = allowed.some((c) => c.id === opts.keep) ? opts.keep : undefined;
  const spend: SpendLine[] = categories.map((c, i) => ({ category: c.key, annual: Math.round((monthly[i] ?? 0) * 1200) / 100 }));
  // Compare one tier per family so upgrades cannot stack selected categories.
  const families = ["tangerine-", "pc-", "rogers-"];
  const ranked: SetResult[] = rankSets(allowed, spend, { size: 2, keep, quebec: opts.quebec,
    allowPair: (a,b) => !families.some(prefix => a.id.startsWith(prefix) && b.id.startsWith(prefix)),
  });
  return {
    allowed,
    keep,
    single: ranked.find((r) => r.ids.length === 1)!,
    pairs: ranked.filter((r) => r.ids.length === 2),
  };
}
