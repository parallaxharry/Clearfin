export const categories = ["Groceries", "Dining", "Gas", "Recurring bills", "Other purchases"];
export const cards = [
  { id: "bmo-cashback", name: "BMO CashBack Mastercard", base: 50 },
  { id: "simplii-cashback", name: "Simplii Cash Back Visa", base: 50 },
  { id: "tangerine-money-back", name: "Tangerine Money-Back", base: 50 },
  { id: "amex-simply-cash", name: "Amex SimplyCash", base: 125 },
  { id: "amex-simply-cash-preferred", name: "Amex SimplyCash Preferred", base: 200 },
];
type Offer = { card: number; keys: number[]; rate: number; cap: number };
const options = [0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].filter(j => j > i).map(j => [i, j]));

// All amounts are cents, rates are basis points. Equal monthly budgets let us
// annualize BMO's statement caps. Only Simplii shares a pool across categories.
function score(budget: number[], ids: number[], selected: number[], quebec: boolean) {
  const offers: Offer[] = [];
  function add(card: number, keys: number[], rate: number, cap = Infinity) {
    if (ids.includes(card)) offers.push({ card, keys, rate, cap });
  }
  add(0, [0], 300, 600000);
  add(0, [3], 100, 600000);
  add(1, [1], 400, 500000);
  add(1, [0, 2, 3], 150, 1500000);
  for (const k of selected) add(2, [k], 200);
  add(3, [0], 200, 1500000);
  add(3, [2], 200);
  add(4, [0], 400, 3000000);
  add(4, [2], 400);
  for (const card of ids) add(card, [0,1,2,3,4], cards[card].base);

  const remaining = budget.slice();
  const lines: { key: number; card: number; amount: number; rate: number }[] = [];
  let earned = 0;
  for (const offer of offers.sort((a,b) => b.rate - a.rate)) {
    // Reserve recurring bills for BMO's 1% tier if Simplii's shared limit runs out.
    for (const key of offer.keys) {
      const amount = Math.min(remaining[key], offer.cap);
      if (!amount) continue;
      remaining[key] -= amount;
      offer.cap -= amount;
      earned += amount * offer.rate;
      lines.push({ key, card: offer.card, rate: offer.rate, amount });
    }
  }
  const fee = ids.includes(4) ? (quebec ? 11900 : 11988) : 0;
  const gross = Math.round(earned / 10000);
  return { ids, gross, fee, net: gross - fee, lines: lines.sort((a,b) => a.key - b.key), selected };
}

export function comparePairs(budget: number[], allowed: number[], keep: number, quebec: boolean) {
  const sets = allowed.flatMap((a,i) => [[a], ...allowed.slice(i+1).map(b => [a,b])]);
  const ranked = sets.filter(ids => keep < 0 || ids.includes(keep)).map(ids =>
    (ids.includes(2) ? options : [[]]).map(choice => score(budget, ids, choice, quebec))
      .sort((a,b) => b.net - a.net)[0]
  ).sort((a,b) => b.net - a.net || a.fee - b.fee);
  return { single: ranked.find(x => x.ids.length === 1)!, pairs: ranked.filter(x => x.ids.length === 2) };
}
