const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const { loadTs } = require("./load-ts.cjs");

const m = loadTs("src/app/tools/grocery-card-finder/model.ts");
const cards = loadTs("src/lib/rewards/files.ts").loadRewardDir(path.join(__dirname, "..", "content/rewards"));
const plain = (v) => JSON.parse(JSON.stringify(v));
// Order of m.stores: Costco, Walmart, Superstore, Sobeys, No Frills, Safeway, FreshCo, Other supermarket.
const month = (o) => m.stores.map((s) => o[s.id] ?? 0);

test("stores keep the tool's eight choices with engine store ids", () => {
  assert.deepEqual(plain(m.stores.map((s) => s.id)), ["costco", "walmart", "superstore", "sobeys", "no-frills", "safeway", "freshco", "other"]);
});

test("monthly amounts become yearly lines; Costco is not grocery, Walmart only when switched on", () => {
  const lines = m.buildLines(month({ costco: 100, walmart: 50, sobeys: 200 }), false);
  assert.deepEqual(plain(lines), [
    { category: "other", annual: 1200, store: "costco" },
    { category: "other", annual: 600, store: "walmart" },
    { category: "grocery", annual: 2400, store: "sobeys" },
  ]);
  assert.equal(m.buildLines(month({ walmart: 50 }), true)[0].category, "grocery");
  assert.deepEqual(plain(m.buildLines(month({ other: 10 }), false)), [{ category: "grocery", annual: 120 }]);
});

test("ranks Visa and Amex cards too, best net first", () => {
  const r = m.rankFinder(cards, month({ sobeys: 500 }), { walmart: false, points: true, paid: true });
  const ids = r.map((x) => x.id);
  assert.ok(ids.includes("amex-simply-cash-preferred") && ids.includes("simplii-cashback"));
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].net >= r[i].net);
});

test("cards a store refuses are flagged with the store names", () => {
  const r = m.rankFinder(cards, month({ "no-frills": 300, sobeys: 100 }), { walmart: false, points: true, paid: true });
  const amex = r.find((x) => x.id === "amex-simply-cash");
  assert.deepEqual(plain(amex.refused), ["No Frills"]);
  assert.deepEqual(plain(r.find((x) => x.id === "bmo-cashback").refused), []);
});

test("filters: no points cards, no fee cards, Costco card only with Costco spending", () => {
  const r = m.rankFinder(cards, month({ sobeys: 100 }), { walmart: false, points: false, paid: false });
  assert.ok(r.every((x) => x.reward === "cash" && x.fee === 0));
  assert.ok(!r.some((x) => x.id === "cibc-costco"));
  assert.ok(m.rankFinder(cards, month({ costco: 100 }), { walmart: false, points: true, paid: true }).some((x) => x.id === "cibc-costco"));
});

test("BMO World Elite at $500/month Sobeys: 5% = $300 minus $139 fee", () => {
  const r = m.rankFinder(cards, month({ sobeys: 500 }), { walmart: false, points: true, paid: true });
  const we = r.find((x) => x.id === "bmo-cashback-world-elite");
  assert.equal(we.gross, 300);
  assert.equal(we.net, 161);
});
