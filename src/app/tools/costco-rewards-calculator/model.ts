import { valueCards } from "@/lib/rewards/engine";
import { STORES } from "@/lib/rewards/stores";
import type { CardRules, SetResult, SpendLine } from "@/lib/rewards/types";

export type Comparison = { kind: "flat"; rate: number; fee: number } | { kind: "card"; id: string };

/** Monthly Costco spending in dollars. */
export interface CostcoSpend {
  warehouse: number;
  online: number;
  gas: number;
}

export function costcoLines(m: CostcoSpend): SpendLine[] {
  const year = (n: number) => Math.round(n * 1200) / 100;
  return [
    { category: "other", store: "costco", annual: year(m.warehouse) },
    { category: "other", store: "costco-online", annual: year(m.online) },
    { category: "gas", store: "costco-gas", annual: year(m.gas) },
  ];
}

/** CIBC Costco with part of its yearly fuel limit already used on other gas or EV charging. */
function withFuelUsed(card: CardRules, used: number): CardRules {
  return {
    ...card,
    earn: card.earn.map((r) => (r.pool === "fuel" && r.cap ? { ...r, cap: { ...r.cap, spend: Math.max(0.01, r.cap.spend - used) } } : r)),
  };
}

/** A hypothetical flat-rate card, assumed accepted everywhere at Costco. */
function flatCard(rate: number, fee: number): CardRules {
  return {
    id: "flat-rate", name: "Flat-rate card", issuer: "", network: "mastercard", reward: "cash",
    fee: { annual: fee }, earn: [{ percent: rate, categories: ["all"] }], sources: [],
  };
}

export function comparisonCards(cards: CardRules[]): CardRules[] {
  return cards.filter((c) => c.id !== "cibc-costco");
}

export function compareCostco(cards: CardRules[], m: CostcoSpend, fuelUsed: number, other: Comparison) {
  const lines = costcoLines(m);
  const cibc = cards.find((c) => c.id === "cibc-costco")!;
  const rival = other.kind === "flat" ? flatCard(other.rate, other.fee) : cards.find((c) => c.id === other.id)!;
  const cibcResult: SetResult = valueCards([withFuelUsed(cibc, fuelUsed)], lines);
  const otherResult: SetResult = valueCards([rival], lines);
  return {
    lines,
    cibc: cibcResult,
    other: otherResult,
    otherName: rival.name,
    refused: otherResult.unpaid.filter((i) => lines[i].annual > 0).map((i) => STORES[lines[i].store!].name),
  };
}
