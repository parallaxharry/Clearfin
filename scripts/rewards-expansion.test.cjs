const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");
const cards = loadTs("src/lib/rewards/files.ts").loadRewardCards();
const { valueCards } = loadTs("src/lib/rewards/engine.ts");
const { comparePairs } = loadTs("src/app/tools/two-card-calculator/model.ts");
const net = (id, ...lines) =>
  valueCards(
    [cards.find((c) => c.id === id)],
    lines.map(([category, annual, store]) => ({ category, annual, store })),
  ).net;
test("TD limits are separate, MBNA and Scotia share limits", () => {
  assert.equal(net("td-cashback-visa", ["grocery", 6000], ["gas", 5000]), 105);
  assert.equal(net("td-cashback-infinite", ["grocery", 16000], ["gas", 15000]), 771);
  assert.equal(net("mbna-smart-cash", ["gas", 3000], ["grocery", 4000]), 125);
  assert.equal(net("mbna-smart-cash-world", ["gas", 3000], ["grocery", 4000]), 91);
  assert.equal(net("scotia-momentum", ["gas", 20000], ["grocery", 6000]), 461);
  assert.equal(net("scotia-momentum-no-fee", ["gas", 12000], ["recurring", 4000]), 155);
  assert.equal(net("scotia-momentum-infinite", ["grocery", 20000], ["recurring", 6000], ["gas", 26000]), 1400);
});
test("Merchant overrides, points values and standard Canadian rates", () => {
  assert.equal(net("rbc-cashback", ["grocery", 1000, "walmart"], ["grocery", 1000, "sobeys"], ["gas", 1000]), 35);
  assert.equal(net("nbc-mycredit", ["dining", 1000], ["other", 1000]), 15);
  assert.equal(net("amex-green", ["grocery", 1000, "superstore"], ["gas", 1000]), 10);
  for (const [id, value] of [
    ["pc-mastercard", 60],
    ["pc-world", 120],
    ["pc-insiders", 120],
  ])
    assert.equal(net(id, ["grocery", 6000, "no-frills"]), value);
  for (const [id, value] of [
    ["rogers-red", 60],
    ["rogers-red-world", 60],
    ["rogers-world-elite", 90],
  ])
    assert.equal(net(id, ["other", 6000, "costco"]), value);
  assert.equal(net("tangerine-world", ["grocery", 2000], ["gas", 2000], ["dining", 1000]), 85);
});
test("Compare distinct tiers, support pinned cards and Quebec", () => {
  const { pairs, allowed, single } = comparePairs(cards, [600, 300, 150, 200, 500], {
    amex: true,
    paid: true,
    costco: false,
    quebec: true,
    keep: "tangerine-world",
  });
  assert.ok(!allowed.some((c) => ["simplii-cashback", "cibc-costco"].includes(c.id)));
  assert.equal(single.ids[0], "tangerine-world");
  assert.ok(
    pairs.length > 0 &&
      pairs.every((p) => p.ids.includes("tangerine-world") && !p.ids.includes("tangerine-money-back")),
  );
});
