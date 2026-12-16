const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");

const m = loadTs("src/lib/coverageModel.ts");
const v = loadTs("src/lib/coverageValidate.ts");
const plain = (value) => JSON.parse(JSON.stringify(value));

const terms = (card, ownPoints = "not-covered", otherPoints = "not-covered") => ({ card, ownPoints, otherPoints });
const cobaltLike = () => ({
  medical: {
    maxPerPerson: 5000000,
    daysByAge: [{ maxAge: 64, days: 15 }],
    longerTrips: "first-days-only",
    payment: terms("none", "covered", "covered"),
    conditions: ["Must have a valid government health insurance plan"],
    refs: "pp. 5–6",
  },
  cancellation: null,
  interruption: null,
  familyOnly: true,
  otherTravel: {
    "flight-delay": { payment: terms("full", "covered", "not-covered"), refs: "p. 18" },
    "travel-accident": { payment: terms("full", "unclear", "unclear"), refs: "p. 30" },
  },
  refs: "pp. 1–6",
});
const limit = (payment = terms("full", "covered", "not-covered")) => ({ perPerson: 1500, perTrip: 5000, payment, refs: "p. 9" });
const input = (over = {}) => ({ paidWith: "card", cost: 3000, travellers: 2, allFamily: true, days: 10, oldestAge: 40, ...over });

// checkPayment
test("checkPayment: card 'none' → met whatever the payment", () => {
  for (const paid of ["card", "other", "other-points", "partly"]) assert.equal(m.checkPayment(terms("none"), paid), "met");
});
test("checkPayment: full on card → met; partly → not-met; other → not-met", () => {
  assert.equal(m.checkPayment(terms("full"), "card"), "met");
  assert.equal(m.checkPayment(terms("full"), "partly"), "not-met");
  assert.equal(m.checkPayment(terms("full"), "other"), "not-met");
});
test("checkPayment: partial → partly met; minShare → partly check", () => {
  assert.equal(m.checkPayment(terms("partial"), "partly"), "met");
  assert.equal(m.checkPayment(terms({ minShare: 0.75 }), "partly"), "check");
  assert.equal(m.checkPayment(terms({ minShare: 0.75 }), "card"), "met");
});
test("checkPayment: not-booked is evaluated as paid on the card", () => {
  assert.equal(m.checkPayment(terms("full"), "not-booked"), "met");
});
test("checkPayment: own points — covered, taxes-on-card, not-covered, unclear", () => {
  assert.equal(m.checkPayment(terms("full", "covered"), "own-points-only"), "met");
  assert.equal(m.checkPayment(terms("full", "taxes-on-card"), "own-points"), "met");
  assert.equal(m.checkPayment(terms("full", "taxes-on-card"), "own-points-only"), "not-met");
  assert.equal(m.checkPayment(terms("full", "not-covered"), "own-points"), "not-met");
  assert.equal(m.checkPayment(terms("full", "unclear"), "own-points"), "check");
});
test("checkPayment: other-program points — not-covered, unclear, taxes-on-card → check", () => {
  assert.equal(m.checkPayment(terms("full", "covered", "not-covered"), "other-points"), "not-met");
  assert.equal(m.checkPayment(terms("full", "covered", "unclear"), "other-points"), "check");
  assert.equal(m.checkPayment(terms("full", "covered", "taxes-on-card"), "other-points"), "check");
  assert.equal(m.checkPayment(terms("full", "covered", "covered"), "other-points"), "met");
});

// medical
test("planTrip: 10 days, age 40, paid elsewhere → medical covered 10 days (no payment rule)", () => {
  const r = m.planTrip(cobaltLike(), input({ paidWith: "other" }));
  assert.deepEqual(plain(r.medical), { status: "covered", daysCovered: 10, maxPerPerson: 5000000 });
});
test("planTrip: 21 days, age 40 → partly, 15 days (Review Focus 6)", () => {
  const r = m.planTrip(cobaltLike(), input({ days: 21 }));
  assert.equal(r.medical.status, "partly");
  assert.equal(r.medical.daysCovered, 15);
});
test("planTrip: longerTrips not-covered, 21 days → not-covered, 0 days", () => {
  const t = cobaltLike();
  t.medical.longerTrips = "not-covered";
  const r = m.planTrip(t, input({ days: 21 }));
  assert.deepEqual([r.medical.status, r.medical.daysCovered], ["not-covered", 0]);
});
test("planTrip: age 65, beyond the last band → not-covered, 0 days (Review Focus 7)", () => {
  const r = m.planTrip(cobaltLike(), input({ oldestAge: 65 }));
  assert.deepEqual([r.medical.status, r.medical.daysCovered], ["not-covered", 0]);
});
test("planTrip: age bands pick the first band that fits", () => {
  const t = cobaltLike();
  t.medical.daysByAge = [{ maxAge: 64, days: 21 }, { maxAge: 74, days: 4 }];
  assert.equal(m.planTrip(t, input({ oldestAge: 70, days: 10 })).medical.daysCovered, 4);
  assert.equal(m.planTrip(t, input({ oldestAge: 64, days: 10 })).medical.daysCovered, 10);
});
test("planTrip: days 0 → needs-days", () => {
  assert.equal(m.planTrip(cobaltLike(), input({ days: 0 })).medical.status, "needs-days");
});
test("planTrip: medical null → not-included", () => {
  const t = cobaltLike();
  t.medical = null;
  assert.equal(m.planTrip(t, input()).medical.status, "not-included");
});
test("planTrip: medical payment not met → payment-not-met, 0 days; unclear → check", () => {
  const t = cobaltLike();
  t.medical.payment = terms("full", "unclear", "not-covered");
  assert.deepEqual(plain(m.planTrip(t, input({ paidWith: "other" })).medical.status), "payment-not-met");
  assert.equal(m.planTrip(t, input({ paidWith: "other" })).medical.daysCovered, 0);
  assert.equal(m.planTrip(t, input({ paidWith: "own-points" })).medical.status, "check");
});

// cancellation / interruption
test("planTrip: cancellation null → not-included", () => {
  assert.equal(m.planTrip(cobaltLike(), input()).cancellation.status, "not-included");
});
test("planTrip: cost 3000, 2 travellers, paid card → covered 3000", () => {
  const t = { ...cobaltLike(), cancellation: limit() };
  assert.deepEqual(plain(m.planTrip(t, input()).cancellation), { status: "covered", amountCovered: 3000, shortBy: 0 });
});
test("planTrip: cost 8000, 4 travellers → partly 5000, short 3000 (per-trip cap)", () => {
  const t = { ...cobaltLike(), cancellation: limit() };
  assert.deepEqual(plain(m.planTrip(t, input({ cost: 8000, travellers: 4 })).cancellation), { status: "partly", amountCovered: 5000, shortBy: 3000 });
});
test("planTrip: cost 4000, 2 travellers → partly 3000 (per-person cap)", () => {
  const t = { ...cobaltLike(), cancellation: limit() };
  assert.deepEqual(plain(m.planTrip(t, input({ cost: 4000 })).cancellation), { status: "partly", amountCovered: 3000, shortBy: 1000 });
});
test("planTrip: own points covered → covered; paid other → payment-not-met", () => {
  const t = { ...cobaltLike(), cancellation: limit() };
  assert.equal(m.planTrip(t, input({ paidWith: "own-points-only" })).cancellation.status, "covered");
  assert.deepEqual(plain(m.planTrip(t, input({ paidWith: "other" })).cancellation), { status: "payment-not-met", amountCovered: 0, shortBy: 3000 });
});
test("planTrip: cost 0 → needs-cost (Review Focus 8)", () => {
  const t = { ...cobaltLike(), interruption: limit() };
  assert.equal(m.planTrip(t, input({ cost: 0 })).interruption.status, "needs-cost");
});

// other travel, family, whole trip
test("planTrip: otherTravel lists each listed coverage with its payment check", () => {
  const r = m.planTrip(cobaltLike(), input({ paidWith: "other-points" }));
  assert.deepEqual(plain(r.otherTravel), [
    { slug: "flight-delay", payment: "not-met" },
    { slug: "travel-accident", payment: "check" },
  ]);
});
test("planTrip: not all family + familyOnly → familyNote", () => {
  assert.equal(m.planTrip(cobaltLike(), input({ allFamily: false })).familyNote, true);
  assert.equal(m.planTrip(cobaltLike(), input()).familyNote, false);
});
test("planTrip: coversWholeTrip needs medical covered and cancellation covered (or no cost)", () => {
  assert.equal(m.planTrip(cobaltLike(), input()).coversWholeTrip, false);
  assert.equal(m.planTrip(cobaltLike(), input({ cost: 0 })).coversWholeTrip, true);
  assert.equal(m.planTrip({ ...cobaltLike(), cancellation: limit() }, input()).coversWholeTrip, true);
  const r = m.planTrip(cobaltLike(), input({ days: 21 }));
  assert.deepEqual([r.coversWholeTrip, r.coversAllMedicalDays], [false, false]);
  assert.equal(m.planTrip(cobaltLike(), input()).coversAllMedicalDays, true);
});
test("tripHeadline never says 'you are covered'", () => {
  assert.equal(m.tripHeadline(15, 21), "Your card's certificate covers 15 of 21 days");
  assert.doesNotMatch(m.tripHeadline(10, 10), /you are covered/i);
});

// validator
const file = (trip) => ({
  slug: "amex-cobalt", cardId: "Amex-cobalt", checkedAt: "2026-12-15",
  certificate: { url: "https://example.com/c.pdf", title: "C", version: "1", insurer: "I", quebecUrl: null },
  coverages: { "trip-cancellation": { status: "not-included", refs: "p. 1" } },
  trip,
});
const errs = (trip) => v.validateCoverageFile(file(trip), "amex-cobalt.json", new Date("2026-12-15"));
test("validate: a good trip block passes", () => {
  assert.deepEqual(plain(errs(cobaltLike())), []);
});
test("validate: descending age bands rejected", () => {
  const t = cobaltLike();
  t.medical.daysByAge = [{ maxAge: 74, days: 4 }, { maxAge: 64, days: 15 }];
  assert.match(errs(t).join("\n"), /daysByAge/);
});
test("validate: negative days rejected", () => {
  const t = cobaltLike();
  t.medical.daysByAge = [{ maxAge: 64, days: -1 }];
  assert.match(errs(t).join("\n"), /daysByAge/);
});
test("validate: missing refs and bad payment rejected", () => {
  const t = cobaltLike();
  delete t.medical.refs;
  t.otherTravel["flight-delay"].payment = { card: "full", ownPoints: "maybe", otherPoints: "covered" };
  const e = errs(t).join("\n");
  assert.match(e, /medical\.refs/);
  assert.match(e, /otherTravel\.flight-delay\.payment/);
});
test("validate: non-positive limits and unknown otherTravel key rejected", () => {
  const t = { ...cobaltLike(), cancellation: { ...limit(), perTrip: 0 } };
  t.otherTravel["emergency-medical"] = { payment: terms("none"), refs: "p" };
  const e = errs(t).join("\n");
  assert.match(e, /cancellation\.perTrip/);
  assert.match(e, /otherTravel\.emergency-medical/);
});
test("validate: slug trip-planner is reserved", () => {
  const f = { ...file(undefined), slug: "trip-planner" };
  assert.match(v.validateCoverageFile(f, "trip-planner.json", new Date("2026-12-15")).join("\n"), /reserved/);
});

// recommendations
const pc = (slug, annualFee, over = {}) => ({ slug, name: slug, annualFee, stale: false, trip: { ...cobaltLike(), ...over } });
test("recommendTrip: whole-trip cards first, merit order, excludes selected and stale, paid on the card", () => {
  const cards = [
    pc("sel", 0, { cancellation: limit() }),
    pc("pricey", 599, { cancellation: limit() }),
    pc("free", 0, { cancellation: limit() }),
    pc("old", 0, { cancellation: limit() }),
    pc("medonly", 0),
  ];
  cards[3].stale = true;
  const r = m.recommendTrip(cards, "sel", input({ paidWith: "other" }));
  assert.equal(r.kind, "whole");
  assert.deepEqual(plain(r.cards.map((c) => c.slug)), ["free", "pricey"]);
});
test("recommendTrip: no whole-trip card → cards covering all medical days", () => {
  const r = m.recommendTrip([pc("a", 0), pc("b", 120)], "x", input());
  assert.equal(r.kind, "medical");
  assert.deepEqual(plain(r.cards.map((c) => c.slug)), ["a", "b"]);
});
test("recommendTrip: nothing fits → empty list", () => {
  const r = m.recommendTrip([pc("a", 0)], "x", input({ oldestAge: 80 }));
  assert.deepEqual(plain(r), { kind: "none", cards: [] });
});
test("recommendTrip: max 3", () => {
  const cards = ["a", "b", "c", "d"].map((s) => pc(s, 0));
  assert.equal(m.recommendTrip(cards, "x", input()).cards.length, 3);
});

// cardPortionOnly: only the part charged to the card is paid back (Amex Gold cancellation, p. 16)
test("planTrip: cardPortionOnly + paid partly → check, nothing promised", () => {
  const t = { ...cobaltLike(), cancellation: { ...limit(terms("partial", "covered", "not-covered")), cardPortionOnly: true } };
  assert.deepEqual(plain(m.planTrip(t, input({ paidWith: "partly" })).cancellation), { status: "check", amountCovered: 0, shortBy: 0 });
});
test("planTrip: cardPortionOnly + paid fully on card → normal limits", () => {
  const t = { ...cobaltLike(), cancellation: { ...limit(terms("partial", "covered", "not-covered")), cardPortionOnly: true } };
  assert.deepEqual(plain(m.planTrip(t, input()).cancellation), { status: "covered", amountCovered: 3000, shortBy: 0 });
});
test("validate: cardPortionOnly must be boolean when present", () => {
  const f = (x) => ({ ...cobaltLike(), cancellation: { ...limit(), cardPortionOnly: x } });
  const errs = (trip) => v.validateCoverageFile({ slug: "x", cardId: "x", checkedAt: "2026-01-01", certificate: { url: "https://a.b/c.pdf", title: "t", version: "v", insurer: "i", quebecUrl: null }, coverages: {}, trip }, "x.json", new Date("2026-12-16")).filter((e) => e.includes("cardPortionOnly"));
  assert.deepEqual(plain(errs(f(true))), []);
  assert.equal(errs(f("yes")).length, 1);
});

// unlimited medical (RBC certificates: "the maximum benefit for emergency medical insurance is unlimited")
test("planTrip: unlimited medical maximum passes through", () => {
  const t = { ...cobaltLike(), medical: { ...cobaltLike().medical, maxPerPerson: "unlimited" } };
  assert.deepEqual(plain(m.planTrip(t, input()).medical), { status: "covered", daysCovered: 10, maxPerPerson: "unlimited" });
});
test("validate: medical maxPerPerson accepts 'unlimited', rejects other text", () => {
  const f = (x) => ({ ...cobaltLike(), medical: { ...cobaltLike().medical, maxPerPerson: x } });
  const errs = (trip) => v.validateCoverageFile({ slug: "x", cardId: "x", checkedAt: "2026-01-01", certificate: { url: "https://a.b/c.pdf", title: "t", version: "v", insurer: "i", quebecUrl: null }, coverages: {}, trip }, "x.json", new Date("2026-12-16")).filter((e) => e.includes("maxPerPerson"));
  assert.deepEqual(plain(errs(f("unlimited"))), []);
  assert.equal(errs(f("lots")).length, 1);
});
test("recommendTrip: unlimited medical ranks above any dollar limit", () => {
  const mk = (slug, max) => ({ slug, name: slug, annualFee: 0, stale: false, trip: { ...cobaltLike(), medical: { ...cobaltLike().medical, maxPerPerson: max } } });
  const r = m.recommendTrip([mk("a", 5000000), mk("b", "unlimited")], "x", input());
  assert.deepEqual(plain(r.cards.map((c) => c.slug)), ["b", "a"]);
});

// no overall per-trip cap (RBC Avion Privilege: "$5,000 per trip" per covered person, no overall maximum)
test("planTrip: perTrip null → only the per-person limit applies", () => {
  const t = { ...cobaltLike(), cancellation: { ...limit(), perPerson: 2500, perTrip: null } };
  assert.deepEqual(plain(m.planTrip(t, input({ cost: 9000, travellers: 4 })).cancellation), { status: "covered", amountCovered: 9000, shortBy: 0 });
});
test("validate: perTrip may be null, not zero", () => {
  const f = (x) => ({ ...cobaltLike(), cancellation: { ...limit(), perTrip: x } });
  const errs = (trip) => v.validateCoverageFile({ slug: "x", cardId: "x", checkedAt: "2026-01-01", certificate: { url: "https://a.b/c.pdf", title: "t", version: "v", insurer: "i", quebecUrl: null }, coverages: {}, trip }, "x.json", new Date("2026-12-16")).filter((e) => e.includes("perTrip"));
  assert.deepEqual(plain(errs(f(null))), []);
  assert.equal(errs(f(0)).length, 1);
});
test("planTrip: perPerson null and perTrip null → no dollar cap, the whole card-paid cost is covered", () => {
  const t = { ...cobaltLike(), interruption: { ...limit(), perPerson: null, perTrip: null } };
  assert.deepEqual(plain(m.planTrip(t, input({ cost: 40000, travellers: 2 })).interruption), { status: "covered", amountCovered: 40000, shortBy: 0 });
});
test("validate: perPerson may be null (no maximum), not zero", () => {
  const f = (x) => ({ ...cobaltLike(), interruption: { ...limit(), perPerson: x, perTrip: null } });
  const errs = (trip) => v.validateCoverageFile({ slug: "x", cardId: "x", checkedAt: "2026-01-01", certificate: { url: "https://a.b/c.pdf", title: "t", version: "v", insurer: "i", quebecUrl: null }, coverages: {}, trip }, "x.json", new Date("2026-12-16")).filter((e) => e.includes("perPerson"));
  assert.deepEqual(plain(errs(f(null))), []);
  assert.equal(errs(f(0)).length, 1);
});
