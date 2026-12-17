const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const { loadTs } = require("./load-ts.cjs");

const m = loadTs("src/app/tools/costco-rewards-calculator/model.ts");
const cards = loadTs("src/lib/rewards/files.ts").loadRewardDir(path.join(__dirname, "..", "content/rewards"));
const by = (id) => cards.find((c) => c.id === id);
const spend = { warehouse: 500, online: 100, gas: 150 };

test("CIBC Costco on the sample: warehouse 1%, Costco.ca 2%, Costco gas 3%", () => {
  const r = m.compareCostco(cards, spend, 0, { kind: "flat", rate: 1.5, fee: 0 });
  assert.equal(r.cibc.gross, 6000 * 0.01 + 1200 * 0.02 + 1800 * 0.03);
});

test("fuel limit used elsewhere shrinks the 3% Costco gas pool", () => {
  const r = m.compareCostco(cards, { warehouse: 0, online: 0, gas: 500 }, 4000, { kind: "flat", rate: 0, fee: 0 });
  // $6,000 Costco gas: $1,000 left in the pool at 3%, $5,000 at 1%.
  assert.equal(r.cibc.gross, 30 + 50);
});

test("flat-rate benchmark earns its rate on all Costco spending minus its fee", () => {
  const r = m.compareCostco(cards, spend, 0, { kind: "flat", rate: 1.5, fee: 10 });
  assert.equal(r.other.net, 9000 * 0.015 - 10);
});

test("a real card from the files: Amex earns nothing at Costco and is flagged", () => {
  const r = m.compareCostco(cards, spend, 0, { kind: "card", id: "amex-simply-cash" });
  assert.equal(r.other.gross, 0);
  assert.equal(r.refused.length, 3);
});

test("a Visa card only earns at Costco.ca", () => {
  const r = m.compareCostco(cards, spend, 0, { kind: "card", id: "simplii-cashback" });
  assert.equal(r.other.gross, 1200 * 0.005);
  assert.deepEqual(JSON.parse(JSON.stringify(r.refused)), ["Costco warehouse", "Costco gas"]);
});

test("choices list excludes the CIBC Costco card itself", () => {
  assert.ok(!m.comparisonCards(cards).some((c) => c.id === "cibc-costco"));
  assert.ok(m.comparisonCards(cards).length === cards.length - 1);
});
