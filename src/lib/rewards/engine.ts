import { storeNetworks } from "./stores";
import type { Allocation, CardRules, Category, EarnRule, SetResult, SpendLine } from "./types";

/*
 * Scores a set of cards against a yearly budget. Budgets are assumed even
 * month to month, so a monthly cap becomes 12 x the cap per year. Each dollar
 * goes to the best rate available in the set, highest rates first; when a
 * capped rate covers several lines, the lines with the worst fallback get it
 * first. Round the combined dollar value once per set.
 */

export interface Options {
  quebec?: boolean;
}

/** Cash value of a rule, in basis points (100 = 1%). */
export function rateBps(card: CardRules, rule: EarnRule): number {
  if (typeof rule.percent === "number") return Math.round(rule.percent * 100);
  // Keep fractional basis points for cards earning one point per $1.50.
  return (rule.points ?? 0) * (card.pointValueCents ?? 0) * 100;
}

function feeOf(card: CardRules, opts: Options): number {
  return opts.quebec && typeof card.fee.quebec === "number" ? card.fee.quebec : card.fee.annual;
}

function matches(rule: EarnRule, line: SpendLine, picked: Category[] | undefined): boolean {
  if (line.store && rule.excludeStores?.includes(line.store)) return false;
  if (rule.stores) return Boolean(line.store && rule.stores.includes(line.store));
  if (rule.choose) return Boolean(picked?.includes(line.category));
  const cats = rule.categories ?? [];
  return cats.includes("all") || cats.includes(line.category);
}

function combos<T>(items: T[], k: number): T[][] {
  if (k <= 0) return [[]];
  if (k >= items.length) return [items.slice()];
  return items.flatMap((item, i) => combos(items.slice(i + 1), k - 1).map((rest) => [item, ...rest]));
}

interface Offer {
  card: string;
  bps: number;
  /** Shared by every offer from the same card and pool. */
  cap: { cents: number };
  lines: number[];
}

function allocate(cards: CardRules[], spend: SpendLine[], choices: Record<string, Category[]>, opts: Options): SetResult {
  const remaining = spend.map((l) => Math.max(0, Math.round(l.annual * 100)));
  const offers: Offer[] = [];
  for (const card of cards) {
    const pools = new Map<string, { cents: number }>();
    for (const rule of card.earn) {
      const lines = spend
        .map((l, i) => i)
        .filter((i) => storeNetworks(spend[i].store).includes(card.network) && matches(rule, spend[i], choices[card.id]));
      if (!lines.length) continue;
      const capCents = rule.cap ? rule.cap.spend * 100 * (rule.cap.per === "month" ? 12 : 1) : Infinity;
      let cap = { cents: capCents };
      if (rule.pool) {
        cap = pools.get(rule.pool) ?? cap;
        pools.set(rule.pool, cap);
      }
      offers.push({ card: card.id, bps: rateBps(card, rule), cap, lines });
    }
  }
  // Stable: equal rates keep card order, so the first card listed wins ties.
  offers.sort((a, b) => b.bps - a.bps);

  const allocations: Allocation[] = [];

  offers.forEach((offer, index) => {
    const later = offers.slice(index + 1);
    const fallback = (line: number) => Math.max(0, ...later.filter((o) => o.lines.includes(line)).map((o) => o.bps));
    const order = offer.lines.slice().sort((a, b) => fallback(a) - fallback(b) || a - b);
    for (const line of order) {
      const cents = Math.min(remaining[line], offer.cap.cents);
      if (cents <= 0) continue;
      remaining[line] -= cents;
      offer.cap.cents -= cents;
      allocations.push({ line, card: offer.card, spend: cents / 100, bps: offer.bps, reward: (cents * offer.bps) / 1000000 });
    }
  });

  // Account-wide limits include base-rate purchases. Assume a steady mix on
  // each card and split each bonus line at the same fraction of the year.
  for (const card of cards) {
    if (!card.accountCap) continue;
    const lines = allocations.filter(line => line.card === card.id);
    const total = lines.reduce((sum, line) => sum + line.spend, 0);
    if (total <= card.accountCap) continue;
    const base = rateBps(card, card.earn[1]);
    const bonus = rateBps(card, card.earn[0]);
    const byLine = new Map<number, number>();
    for (const line of lines) byLine.set(line.line, (byLine.get(line.line) ?? 0) + line.spend);
    // Rebuild from original amounts including any overflow already at base.
    for (let i = allocations.length - 1; i >= 0; --i)
      if (allocations[i].card === card.id) allocations.splice(i, 1);
    for (const [line, amount] of byLine) {
      const eligible = matches(card.earn[0], spend[line], undefined);
      const first = eligible ? Math.round(amount * 100 * card.accountCap / total) / 100 : 0;
      const rest = Math.round((amount - first) * 100) / 100;
      if (first > 0) allocations.push({ line, card: card.id, spend: first, bps: bonus, reward: first * bonus / 10000 });
      if (rest > 0) allocations.push({ line, card: card.id, spend: rest, bps: base, reward: rest * base / 10000 });
    }
  }
  const gross = Math.round(allocations.reduce((sum, line) => sum + line.reward, 0) * 100 + 1e-8) / 100;
  const fee = Math.round(cards.reduce((sum, c) => sum + feeOf(c, opts), 0) * 100) / 100;
  const unpaid = spend
    .map((l, i) => i)
    .filter((i) => remaining[i] > 0 && !cards.some((c) => storeNetworks(spend[i].store).includes(c.network)));
  return {
    ids: cards.map((c) => c.id),
    gross,
    fee,
    net: Math.round((gross - fee) * 100) / 100,
    lines: allocations.sort((a, b) => a.line - b.line || b.bps - a.bps),
    unpaid,
    choices,
  };
}

/** Value one set of cards used together, trying every allowed pick for choose rules. */
export function valueCards(cards: CardRules[], spend: SpendLine[], opts: Options = {}): SetResult {
  let options: Record<string, Category[]>[] = [{}];
  for (const card of cards) {
    const rule = card.earn.find((r) => r.choose);
    if (!rule) continue;
    const picks = combos(rule.from ?? [], rule.choose ?? 0);
    options = options.flatMap((o) => picks.map((p) => ({ ...o, [card.id]: p })));
  }
  let best: SetResult | null = null;
  for (const choices of options) {
    const result = allocate(cards, spend, choices, opts);
    if (!best || result.net > best.net) best = result;
  }
  return best!;
}

/** Every single card, and every pair when size is 2, ranked by net value (lower fee breaks ties). */
export function rankSets(
  cards: CardRules[],
  spend: SpendLine[],
  opts: Options & { size?: 1 | 2; keep?: string; allowPair?: (a: CardRules, b: CardRules) => boolean } = {},
): SetResult[] {
  const sets: CardRules[][] = [];
  cards.forEach((a, i) => {
    sets.push([a]);
    if (opts.size === 2) for (const b of cards.slice(i + 1)) {
      if (!opts.allowPair || opts.allowPair(a,b)) sets.push([a,b]);
    }
  });
  return sets
    .filter((set) => !opts.keep || set.some((c) => c.id === opts.keep))
    .map((set) => valueCards(set, spend, opts))
    .sort((a, b) => b.net - a.net || a.fee - b.fee);
}
