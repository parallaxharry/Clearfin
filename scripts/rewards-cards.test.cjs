const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const { loadTs } = require("./load-ts.cjs");

const files = loadTs("src/lib/rewards/files.ts");
const e = loadTs("src/lib/rewards/engine.ts");
const cards = files.loadRewardDir(path.join(__dirname, "..", "content/rewards"));
const by = (id) => cards.find((c) => c.id === id);
const line = (category, annual, store) => (store ? { category, annual, store } : { category, annual });

test("loads every rule file", () => {
  assert.ok(cards.length >= 8);
  assert.ok(by("bmo-cashback") && by("pc-world-elite"));
});

test("loader throws on an invalid file", () => {
  const fs = require("node:fs"); const os = require("node:os");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rw-"));
  fs.writeFileSync(path.join(dir, "bad.json"), JSON.stringify({ id: "bad" }));
  assert.throws(() => files.loadRewardDir(dir), /Invalid rewards data/);
});

test("BMO CashBack: $750/month groceries = $500 at 3% + $250 at 0.5%", () => {
  const r = e.valueCards([by("bmo-cashback")], [line("grocery", 9000)]);
  assert.equal(r.gross, 195);
});

test("SimplyCash Preferred: grocery cap $30,000, gas uncapped, fee $119.88 or $119 in Quebec", () => {
  const card = by("amex-simply-cash-preferred");
  const r = e.valueCards([card], [line("grocery", 35000), line("gas", 5000)]);
  assert.equal(r.gross, 30000 * 0.04 + 5000 * 0.02 + 5000 * 0.04);
  assert.equal(r.fee, 119.88);
  assert.equal(e.valueCards([card], [], { quebec: true }).fee, 119);
});

test("Amex cannot be used at No Frills or Costco", () => {
  const r = e.valueCards([by("amex-simply-cash")], [line("grocery", 1000, "no-frills"), line("other", 1000, "costco")]);
  assert.equal(r.gross, 0);
  assert.equal(r.unpaid.length, 2);
});

test("PC World Elite: 30 points/$ at Loblaw stores is 3%, elsewhere 1%", () => {
  const r = e.valueCards([by("pc-world-elite")], [line("grocery", 1000, "superstore"), line("grocery", 1000, "sobeys")]);
  assert.equal(r.gross, 30 + 10);
});

test("CIBC Costco: Costco gas 3%, Costco.ca 2%, warehouse 1%", () => {
  const r = e.valueCards([by("cibc-costco")], [line("gas", 1000, "costco-gas"), line("other", 1000, "costco-online"), line("other", 1000, "costco")]);
  assert.equal(r.gross, 30 + 20 + 10);
});

test("Simplii: one $15,000 cap shared by gas, grocery, drugstore and recurring", () => {
  const r = e.valueCards([by("simplii-cashback")], [line("grocery", 10000), line("gas", 10000)]);
  assert.equal(r.gross, 15000 * 0.015 + 5000 * 0.005);
});

test("CIBC Costco caps: gas shares $5,000 a year, Costco.ca 2% on the first $8,000", () => {
  const r = e.valueCards([by("cibc-costco")], [line("gas", 6000, "costco-gas"), line("other", 10000, "costco-online")]);
  assert.equal(r.gross, 5000 * 0.03 + 1000 * 0.01 + 8000 * 0.02 + 2000 * 0.01);
});
