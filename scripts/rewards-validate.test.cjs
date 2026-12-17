const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { loadTs } = require("./load-ts.cjs");

const v = loadTs("src/lib/rewards/validate.ts");
const plain = (x) => JSON.parse(JSON.stringify(x));
const ok = () => ({
  id: "x-card", name: "X Card", issuer: "X", network: "visa", reward: "cash", fee: { annual: 0 },
  earn: [{ percent: 2, categories: ["grocery"], cap: { spend: 500, per: "month" } }, { percent: 0.5, categories: ["all"] }],
  sources: [{ url: "https://x.example/terms", checked: "2026-12-17" }],
});
const errs = (mut) => { const f = ok(); mut(f); return v.validateRules(f, "x-card.json"); };

test("a well-formed file has no errors", () => {
  assert.deepEqual(plain(v.validateRules(ok(), "x-card.json")), []);
});

test("file name must match id", () => {
  assert.match(v.validateRules(ok(), "y.json").join(), /id/);
});

test("needs a base rule covering all purchases", () => {
  assert.match(errs((f) => f.earn.pop()).join(), /all/);
});

test("rule needs exactly one of percent or points", () => {
  assert.match(errs((f) => { f.earn[0].points = 2; }).join(), /percent or points/);
  assert.match(errs((f) => { delete f.earn[0].percent; }).join(), /percent or points/);
});

test("points card needs pointValueCents", () => {
  assert.match(errs((f) => { f.reward = "points"; f.earn = [{ points: 1, categories: ["all"] }]; }).join(), /pointValueCents/);
});

test("unknown category, network, store or cap period is rejected", () => {
  assert.match(errs((f) => { f.earn[0].categories = ["groceries"]; }).join(), /category/);
  assert.match(errs((f) => { f.network = "discover"; }).join(), /network/);
  assert.match(errs((f) => { f.earn[0].excludeStores = ["nowhere"]; }).join(), /store/);
  assert.match(errs((f) => { f.earn[0].cap.per = "week"; }).join(), /cap/);
});

test("needs at least one dated source", () => {
  assert.match(errs((f) => { f.sources = []; }).join(), /source/);
  assert.match(errs((f) => { f.sources[0].checked = "recently"; }).join(), /source/);
});

test("every committed rule file is valid", () => {
  const dir = path.join(__dirname, "..", "content/rewards");
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.endsWith(".json")) : [];
  for (const n of names) {
    assert.deepEqual(plain(v.validateRules(JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")), n)), [], n);
  }
});

test("pooled rules must state the same cap", () => {
  const msg = errs((f) => {
    f.earn = [
      { percent: 3, categories: ["gas"], cap: { spend: 5000, per: "year" }, pool: "fuel" },
      { percent: 2, categories: ["grocery"], cap: { spend: 4000, per: "year" }, pool: "fuel" },
      { percent: 1, categories: ["all"] },
    ];
  }).join();
  assert.match(msg, /pool/);
});
