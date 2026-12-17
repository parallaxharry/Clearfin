import { valueCards } from "@/lib/rewards/engine";
import { STORES } from "@/lib/rewards/stores";
import type { CardRules, SpendLine } from "@/lib/rewards/types";

export const stores = [
  { id: "costco", name: "Costco warehouse" },
  { id: "walmart", name: "Walmart" },
  { id: "superstore", name: "Real Canadian Superstore" },
  { id: "sobeys", name: "Sobeys" },
  { id: "no-frills", name: "No Frills" },
  { id: "safeway", name: "Safeway" },
  { id: "freshco", name: "FreshCo" },
  { id: "other", name: "Other supermarket" },
];

/** Monthly dollars per store (in stores order) to yearly engine lines. Zero stores are dropped. */
export function buildLines(monthly: number[], walmartGrocery: boolean): SpendLine[] {
  const lines: SpendLine[] = [];
  stores.forEach((store, i) => {
    const annual = Math.round((monthly[i] ?? 0) * 12 * 100) / 100;
    if (annual <= 0) return;
    // Costco is a wholesale club, not a grocery store, under every issuer's grocery definition we checked.
    const grocery = store.id !== "costco" && (store.id !== "walmart" || walmartGrocery);
    const line: SpendLine = { category: grocery ? "grocery" : "other", annual };
    if (STORES[store.id]) line.store = store.id;
    lines.push(line);
  });
  return lines;
}

export interface FinderResult {
  id: string;
  name: string;
  reward: "cash" | "points";
  fee: number;
  gross: number;
  net: number;
  /** Stores in the budget that do not accept this card's network. */
  refused: string[];
  notes: string[];
}

export function rankFinder(
  cards: CardRules[],
  monthly: number[],
  opts: { walmart: boolean; points: boolean; paid: boolean },
): FinderResult[] {
  const lines = buildLines(monthly, opts.walmart);
  const costco = lines.some((l) => l.store === "costco");
  return cards
    .filter((c) => (opts.points || c.reward === "cash") && (opts.paid || c.fee.annual === 0) && (c.id !== "cibc-costco" || costco))
    .map((card) => {
      const r = valueCards([card], lines);
      return {
        id: card.id,
        name: card.name,
        reward: card.reward,
        fee: r.fee,
        gross: r.gross,
        net: r.net,
        refused: r.unpaid.map((i) => STORES[lines[i].store!]?.name ?? "Unknown store"),
        notes: [...card.earn.map((e) => e.note).filter((n): n is string => Boolean(n)), ...(card.notes ? [card.notes] : [])],
      };
    })
    .sort((a, b) => b.net - a.net || a.fee - b.fee);
}
