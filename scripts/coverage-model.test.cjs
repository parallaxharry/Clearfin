const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");

const m = loadTs("src/lib/coverageModel.ts");
// Values come from a vm sandbox (other realm); copy them so deepStrictEqual compares structure.
const plain = (value) => JSON.parse(JSON.stringify(value));

const q = (id, results) => ({
  id,
  ask: `${id}?`,
  options: results.map((result, i) => ({ label: `${id}-${i}`, result, why: result === "ok" ? undefined : `${id} ${result} reason` })),
});
const questions = [q("paid", ["ok", "check", "fail"]), q("age", ["ok", "fail"])];

test("SITUATIONS has 12 entries, unique slugs, first is emergency-medical", () => {
  assert.equal(m.SITUATIONS.length, 12);
  assert.equal(new Set(m.SITUATIONS.map((s) => s.slug)).size, 12);
  assert.equal(m.SITUATIONS[0].slug, "emergency-medical");
  assert.equal(m.SITUATIONS[0].name, "Emergency medical while travelling");
});

test("evaluateAnswers: all ok → met, reasons []", () => {
  assert.deepEqual(plain(m.evaluateAnswers(questions, { paid: 0, age: 0 })), { result: "met", reasons: [] });
});

test("evaluateAnswers: one fail and one check → fail, only the fail's why", () => {
  const v = m.evaluateAnswers(questions, { paid: 1, age: 1 });
  assert.equal(v.result, "fail");
  assert.deepEqual(plain(v.reasons), ["age fail reason"]);
});

test("evaluateAnswers: check only → check with its why", () => {
  const v = m.evaluateAnswers(questions, { paid: 1, age: 0 });
  assert.equal(v.result, "check");
  assert.deepEqual(plain(v.reasons), ["paid check reason"]);
});

test("evaluateAnswers: 1 of 2 answered → incomplete", () => {
  assert.equal(m.evaluateAnswers(questions, { paid: 0 }).result, "incomplete");
});

test("evaluateAnswers: answer changed from fail to ok → met (no hidden state)", () => {
  assert.equal(m.evaluateAnswers(questions, { paid: 2, age: 0 }).result, "fail");
  assert.equal(m.evaluateAnswers(questions, { paid: 0, age: 0 }).result, "met");
});

test("evaluateAnswers: out-of-range option index → incomplete", () => {
  assert.equal(m.evaluateAnswers(questions, { paid: 7, age: 0 }).result, "incomplete");
});

test("freshness: exactly 12 months → stale", () => {
  assert.equal(m.freshness("2025-12-15", new Date("2026-12-15")).stale, true);
});

test("freshness: one day short of 12 months → fresh, 11 months", () => {
  const f = m.freshness("2025-12-16", new Date("2026-12-15"));
  assert.equal(f.stale, false);
  assert.equal(f.ageMonths, 11);
});

test("rankAlternatives: fee asc, limit desc (missing last), name, max trims", () => {
  const cards = [
    { name: "Zeta", annualFee: 120, headlineLimit: 500 },
    { name: "Alpha", annualFee: 120 },
    { name: "Beta", annualFee: 120, headlineLimit: 1000 },
    { name: "Free", annualFee: 0 },
    { name: "Aardvark", annualFee: 120, headlineLimit: 500 },
  ];
  assert.deepEqual(plain(m.rankAlternatives(cards).map((c) => c.name)), ["Free", "Beta", "Aardvark", "Zeta", "Alpha"]);
  assert.deepEqual(plain(m.rankAlternatives(cards, 3).map((c) => c.name)), ["Free", "Beta", "Aardvark"]);
});

test("rankAlternatives([]) → []", () => {
  assert.deepEqual(plain(m.rankAlternatives([])), []);
});

test("COPY never says 'you are covered'", () => {
  for (const value of Object.values(m.COPY)) assert.doesNotMatch(value, /you are covered/i);
  assert.equal(m.COPY.footer, "The insurance certificate decides coverage. Read it or call the number below before you spend money.");
});

test("situationBySlug finds a known slug and returns null otherwise", () => {
  assert.equal(m.situationBySlug("rental-car").name, "Rental car damage and theft");
  assert.equal(m.situationBySlug("pet-insurance"), null);
});

test("formatCheckedDate gives a long Canadian date", () => {
  assert.equal(m.formatCheckedDate("2026-12-05"), "5 December 2026");
});

test("insuranceItemsFromCoverage lists included entries in SITUATIONS order, skipping not-included", () => {
  const file = {
    coverages: {
      "rental-car": { status: "included", summary: "Rental summary" },
      "trip-cancellation": { status: "not-included", refs: "x" },
      "emergency-medical": { status: "included", summary: "Medical summary" },
    },
  };
  assert.deepEqual(plain(m.insuranceItemsFromCoverage(file)), [
    { title: "Emergency medical while travelling", description: "Medical summary" },
    { title: "Rental car damage and theft", description: "Rental summary" },
  ]);
});
