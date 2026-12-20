const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const { loadTs } = require("./load-ts.cjs");

const m = loadTs("src/app/tools/two-card-calculator/model.ts");
const cards = loadTs("src/lib/rewards/files.ts").loadRewardDir(path.join(__dirname, "..", "content/rewards"));
const plain = (v) => JSON.parse(JSON.stringify(v));
const all = { amex: true, paid: true, quebec: false, costco: true };

test("spending categories map to engine categories", () => {
  assert.deepEqual(plain(m.categories.map((c) => c.key)), ["grocery", "dining", "gas", "recurring", "other", "travel"]);
});

test("compares every pair of allowed cards", () => {
  const r = m.comparePairs(cards, [600, 300, 150, 200, 500], all);
  const n = r.allowed.length;
  assert.equal(n, cards.length);
  // Two tiers of the same card family are never paired.
  const family = (id) => ["tangerine-", "pc-", "rogers-"].find((p) => id.startsWith(p));
  const ids = r.allowed.map((c) => c.id);
  let expected = 0;
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { if (!family(a) || family(a) !== family(b)) expected++; }));
  assert.equal(r.pairs.length, expected);
  assert.ok(r.pairs.every((p) => !family(p.ids[0]) || family(p.ids[0]) !== family(p.ids[1])));
  for (let i = 1; i < r.pairs.length; i++) assert.ok(r.pairs[i - 1].net >= r.pairs[i].net);
  assert.ok(r.single.ids.length === 1);
});

test("filters: no Amex, no fee cards, Costco card only with membership", () => {
  const r = m.comparePairs(cards, [100, 0, 0, 0, 0], { amex: false, paid: false, quebec: false, costco: false });
  assert.ok(r.allowed.every((c) => c.network !== "amex" && c.fee.annual === 0 && c.id !== "cibc-costco"));
});

test("Quebec uses the Quebec fee and leaves out Simplii", () => {
  const r = m.comparePairs(cards, [100, 0, 0, 0, 0], { ...all, quebec: true });
  assert.ok(!r.allowed.some((c) => c.id === "simplii-cashback"));
  const scp = r.pairs.find((p) => p.ids.includes("amex-simply-cash-preferred"));
  assert.ok(scp.fee === 119 || scp.fee === 119 + 139);
});

test("keep returns only pairs containing that card and uses it as the single", () => {
  const r = m.comparePairs(cards, [600, 300, 150, 200, 500], { ...all, keep: "bmo-cashback" });
  assert.ok(r.pairs.every((p) => p.ids.includes("bmo-cashback")));
  assert.deepEqual(plain(r.single.ids), ["bmo-cashback"]);
});
