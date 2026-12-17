export const stores = ["Costco warehouse", "Walmart", "Real Canadian Superstore", "Sobeys", "No Frills", "Safeway", "FreshCo", "Other supermarket"];

export function rank(amounts: number[], groceryWalmart: boolean, points: boolean, paid: boolean) {
  // Monthly amounts in cents, repeated for twelve equal statement cycles.
  const total = amounts.reduce((sum, n) => sum + n, 0);
  const grocery = total - amounts[0] - (groceryWalmart ? 0 : amounts[1]);
  const pc = amounts[2] + amounts[4];
  const capped = Math.min(grocery, 50000);
  const cards = [
    {id:"bmo-cashback", name:"BMO CashBack Mastercard", fee:0,
      weighted:total * 50 + capped * 250, note:"3% on up to $500 of groceries per cycle, then 0.5%. Other purchases earn 0.5%."},
    {id:"tangerine-money-back", name:"Tangerine Money-Back", fee:0,
      weighted:total * 50 + grocery * 150, note:"2% with Grocery selected as a bonus category, 0.5% elsewhere."},
    ...(amounts[0] > 0 ? [{id:"cibc-costco", name:"CIBC Costco Mastercard", fee:0,
      weighted:total * 100, note:"1% on these purchases. Requires a Costco membership."}] : []),
    ...(points ? [{id:"pc-world-elite", name:"PC World Elite Mastercard", fee:0,
      weighted:total * 100 + pc * 200, note:"PC Optimum value at grocery redemption. 30 points per dollar at participating Superstore and No Frills locations, 10 elsewhere here."}] : []),
    ...(paid ? [{id:"bmo-cashback-world-elite", name:"BMO CashBack World Elite", fee:12000,
      weighted:total * 100 + capped * 400, note:"5% on up to $500 of groceries per cycle, then 1%. Other purchases earn 1%."}] : []),
  ];
  const results = cards.map(card => ({...card, net:Math.round(card.weighted * 12 / 10000) - card.fee}))
    .sort((a,b) => b.net - a.net || a.fee - b.fee);
  return {total, grocery, results};
}
