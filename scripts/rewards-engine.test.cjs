const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");

const e = loadTs("src/lib/rewards/engine.ts");
const plain = (v) => JSON.parse(JSON.stringify(v));

// Made-up cards: these tests pin the engine's mechanics, not any real card.
const card = (id, earn, extra = {}) => ({
  id, name: id, issuer: "Test", network: "mastercard", reward: "cash", fee: { annual: 0 },
  earn, sources: [{ url: "https://example.com", checked: "2026-12-17" }], ...extra,
});
const flat1 = card("flat1", [{ percent: 1, categories: ["all"] }]);
const groc3 = card("groc3", [
  { percent: 3, categories: ["grocery"], cap: { spend: 500, per: "month" } },
  { percent: 0.5, categories: ["all"] },
]);
const shared2 = card("shared2", [
  { percent: 2, categories: ["grocery", "gas"], cap: { spend: 1000, per: "year" } },
  { percent: 1, categories: ["all"] },
], { network: "visa", fee: { annual: 10, quebec: 5 } });
const pick = card("pick", [
  { percent: 2, choose: 2, from: ["grocery", "dining", "gas", "recurring"] },
  { percent: 0.5, categories: ["all"] },
]);
const costcoOnly = card("costcoOnly", [
  { percent: 2, stores: ["costco"] },
  { percent: 3, categories: ["grocery"], excludeStores: ["walmart"] },
  { percent: 1, categories: ["all"] },
]);
const pts = card("pts", [{ points: 10, categories: ["all"] }], { reward: "points", pointValueCents: 0.1 });
const amex = card("amex", [{ percent: 5, categories: ["all"] }], { network: "amex" });

const line = (category, annual, store) => (store ? { category, annual, store } : { category, annual });

test("rateBps converts percent and points to basis points of cash value", () => {
  assert.equal(e.rateBps(flat1, flat1.earn[0]), 100);
  assert.equal(e.rateBps(pts, pts.earn[0]), 100); // 10 points/$ x 0.1 cent
});

test("flat card earns its rate on everything and subtracts the fee", () => {
  const r = e.valueCards([flat1], [line("grocery", 1000), line("other", 2000)]);
  assert.equal(r.gross, 30);
  assert.equal(r.fee, 0);
  assert.equal(r.net, 30);
});

test("monthly cap applies per month of an even annual budget, then the base rate", () => {
  // $9,000/yr groceries = $750/month: $500 at 3%, $250 at 0.5%.
  const r = e.valueCards([groc3], [line("grocery", 9000)]);
  assert.equal(r.gross, 6000 * 0.03 + 3000 * 0.005);
});

test("one cap is shared by every category in its rule", () => {
  const r = e.valueCards([shared2], [line("grocery", 800), line("gas", 800)]);
  // $1,000 at 2%, the other $600 at 1%.
  assert.equal(r.gross, 20 + 6);
});

test("Quebec fee is used when quebec is set", () => {
  assert.equal(e.valueCards([shared2], [], { quebec: true }).fee, 5);
  assert.equal(e.valueCards([shared2], []).fee, 10);
});

test("choose-N bonus picks the categories worth most and reports them", () => {
  const r = e.valueCards([pick], [line("grocery", 100), line("dining", 3000), line("gas", 2000), line("recurring", 50)]);
  assert.deepEqual(plain(r.choices), { pick: ["dining", "gas"] });
  assert.equal(r.gross, 5000 * 0.02 + 150 * 0.005);
});

test("store-only rule applies only at that store; excluded store falls to base", () => {
  const r = e.valueCards([costcoOnly], [
    line("grocery", 1000, "costco"), line("grocery", 1000, "walmart"), line("grocery", 1000),
  ]);
  // costco grocery: best of store 2% vs grocery 3% (costco not excluded) = 3%; walmart excluded = 1%.
  assert.equal(r.gross, 30 + 10 + 30);
});

test("a store that does not take the card's network earns nothing and is reported unpaid", () => {
  const r = e.valueCards([amex], [line("grocery", 1000, "costco"), line("grocery", 1000)]);
  assert.equal(r.gross, 50);
  assert.deepEqual(plain(r.unpaid), [0]);
});

test("two cards: each line goes to the card that pays more on it", () => {
  const r = e.valueCards([groc3, amex], [line("grocery", 6000, "costco"), line("dining", 1000)]);
  // Costco only takes Mastercard, so groc3 gets it; Amex 5% gets dining.
  assert.equal(r.gross, 6000 * 0.03 + 1000 * 0.05);
  const costco = r.lines.find((l) => l.line === 0);
  assert.equal(costco.card, "groc3");
});

test("spend over one card's cap spills to the other card's best rate", () => {
  const r = e.valueCards([groc3, flat1], [line("grocery", 9000)]);
  assert.equal(r.gross, 6000 * 0.03 + 3000 * 0.01);
});

test("shared pool goes first to the line with the worst fallback", () => {
  // shared2's $1,000 pool at 2% covers gas and groceries. Gas can fall back to
  // gas15's 1.5%, groceries only to 1%, so the pool must go to groceries even
  // though gas is listed first: 2% x 1000 + 1.5% x 1000.
  const gas15 = card("gas15", [{ percent: 1.5, categories: ["gas"] }]);
  const r = e.valueCards([shared2, gas15], [line("gas", 1000), line("grocery", 1000)]);
  assert.equal(r.gross, 20 + 15);
});

test("rankSets ranks every 1- and 2-card set by net value, fee breaking ties", () => {
  const ranked = e.rankSets([flat1, groc3, amex], [line("grocery", 6000, "costco"), line("dining", 1000)], { size: 2 });
  assert.equal(ranked.length, 6); // 3 singles + 3 pairs
  for (let i = 1; i < ranked.length; i++) assert.ok(ranked[i - 1].net >= ranked[i].net);
  assert.deepEqual(plain(ranked[0].ids), ["groc3", "amex"]);
});

test("rankSets with keep only returns sets containing that card", () => {
  const ranked = e.rankSets([flat1, groc3, amex], [line("grocery", 100)], { size: 2, keep: "amex" });
  assert.ok(ranked.every((r) => r.ids.includes("amex")));
  assert.equal(ranked.length, 3);
});

test("money is rounded to cents once per set, not per line", () => {
  const r = e.valueCards([flat1], [line("other", 0.5), line("other", 0.5)]);
  assert.equal(r.gross, 0.01);
});

test("merit order: the engine never reads affiliate or payout data", () => {
  const fs = require("node:fs"); const path = require("node:path");
  const dir = path.join(__dirname, "..", "src/lib/rewards");
  for (const f of fs.readdirSync(dir)) {
    assert.doesNotMatch(fs.readFileSync(path.join(dir, f), "utf8").replace(/^\s*(\*|\/\/).*$/gm, ""), /payout|affiliate|finly|bankUrl|rebate/i, f);
  }
});

test("rules with the same pool share one cap even at different rates", () => {
  const pooled = card("pooled", [
    { percent: 3, stores: ["costco-gas"], cap: { spend: 5000, per: "year" }, pool: "fuel" },
    { percent: 2, categories: ["gas"], cap: { spend: 5000, per: "year" }, pool: "fuel" },
    { percent: 1, categories: ["all"] },
  ]);
  // $4,000 Costco gas at 3% takes the pool first, then $1,000 of the $3,000 other gas at 2%, rest 1%.
  const r = e.valueCards([pooled], [line("gas", 4000, "costco-gas"), line("gas", 3000)]);
  assert.equal(r.gross, 120 + 20 + 20);
});
