const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");

const { validateCoverageFile } = loadTs("src/lib/coverageValidate.ts");
const TODAY = new Date("2026-12-15T12:00:00Z");
const plain = (value) => JSON.parse(JSON.stringify(value));

function valid() {
  return {
    slug: "amex-cobalt",
    cardId: "Amex-cobalt",
    checkedAt: "2026-12-10",
    certificate: { url: "https://example.com/c.pdf", title: "Certificate", version: "Rev. 1", insurer: "Insurer", quebecUrl: null },
    coverages: {
      "baggage-delay": {
        status: "included",
        summary: "Up to $500",
        headlineLimit: 500,
        limits: [{ label: "Per trip", value: "$500" }],
        whoIsCovered: "Cardmember",
        questions: [{ id: "paid", ask: "Paid on card?", options: [
          { label: "Yes", result: "ok" },
          { label: "Part", result: "check", why: "s. 2.1" },
          { label: "No", result: "fail", why: "s. 2.1" },
        ] }],
        exclusions: ["Cargo"],
        claims: { phone: [{ label: "Canada", value: "1-800" }], reportWithin: "30 days", keep: ["PIR"] },
        refs: "pp. 14-16",
      },
      "rental-car": { status: "not-included", refs: "Not listed" },
    },
  };
}

function errorsFor(mutate) {
  const file = valid();
  mutate(file);
  return plain(validateCoverageFile(file, "amex-cobalt.json", TODAY));
}

function expectOne(mutate, fragment) {
  const errors = errorsFor(mutate);
  assert.equal(errors.length, 1, `expected one error, got ${JSON.stringify(errors)}`);
  assert.match(errors[0], new RegExp(fragment));
  assert.match(errors[0], /^amex-cobalt\.json: /);
}

test("valid file → no errors", () => assert.deepEqual(errorsFor(() => {}), []));
test("uppercase slug", () => expectOne((f) => { f.slug = "Amex-cobalt"; }, "slug must be lowercase"));
test("reserved slug 'situation'", () => {
  const errors = plain(validateCoverageFile({ ...valid(), slug: "situation" }, "situation.json", TODAY));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /slug is reserved/);
});
test("slug doesn't match file name", () => expectOne((f) => { f.slug = "amex-gold"; }, "slug must match file name"));
test("invalid checkedAt", () => expectOne((f) => { f.checkedAt = "2026-13-01"; }, "checkedAt"));
test("future checkedAt", () => expectOne((f) => { f.checkedAt = "2026-12-16"; }, "checkedAt is in the future"));
test("http certificate url", () => expectOne((f) => { f.certificate.url = "http://x.com/c.pdf"; }, "https"));
test("http quebecUrl", () => expectOne((f) => { f.certificate.quebecUrl = "http://x.com/q.pdf"; }, "https"));
test("unknown situation", () => expectOne((f) => { f.coverages["pet-insurance"] = { status: "not-included", refs: "x" }; }, "unknown situation"));
test("included with no questions", () => expectOne((f) => { f.coverages["baggage-delay"].questions = []; }, "at least one question"));
test("missing claims.reportWithin", () => expectOne((f) => { delete f.coverages["baggage-delay"].claims.reportWithin; }, "claims.reportWithin"));
test("fail option without why", () => expectOne((f) => { delete f.coverages["baggage-delay"].questions[0].options[2].why; }, "why"));
test("check option without why", () => expectOne((f) => { delete f.coverages["baggage-delay"].questions[0].options[1].why; }, "why"));
test("missing refs", () => expectOne((f) => { delete f.coverages["rental-car"].refs; }, "refs"));
test("duplicate question id", () => expectOne((f) => {
  const qs = f.coverages["baggage-delay"].questions;
  qs.push({ ...qs[0] });
}, "duplicate question id"));
test("bad status", () => expectOne((f) => { f.coverages["rental-car"].status = "maybe"; }, "status"));
test("no coverages", () => expectOne((f) => { f.coverages = {}; }, "no coverages"));
test("collects several errors at once", () => {
  assert.equal(errorsFor((f) => { f.slug = "X"; f.checkedAt = "nope"; }).length >= 2, true);
});
