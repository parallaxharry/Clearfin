const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const REBATE_LINK = "https://www.finlywealth.com/rebates/example";

function loadAt(isoNow) {
  const source = fs.readFileSync(path.join(root, "src/lib/finlyRebates.ts"), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const fixedNow = Date.parse(isoNow);
  class FixedDate extends Date { static now() { return fixedNow; } }
  const module = { exports: {} };
  vm.runInNewContext(compiled, { module, exports: module.exports, require, URL, Date: FixedDate }, { filename: "finlyRebates.ts" });
  return module.exports;
}

test("Boxing Day: Scotia Gold Amex shows the $200 rebate through December 31, 2026", () => {
  const { getFinlyRebate } = loadAt("2026-12-25T17:00:00.000Z");
  assert.equal(getFinlyRebate("scotia-gold", REBATE_LINK).amount, 200);
  const lastEvening = loadAt("2027-01-01T04:59:00.000Z");
  assert.equal(lastEvening.getFinlyRebate("scotia-gold", REBATE_LINK).amount, 200);
});

test("Boxing Day: Scotia Gold Amex falls back to $150 once December 31 ends (Eastern)", () => {
  const { getFinlyRebate } = loadAt("2027-01-01T05:00:01.000Z");
  assert.equal(getFinlyRebate("scotia-gold", REBATE_LINK).amount, 150);
});

test("Amex rebates end after December 30, 2026 (Eastern), as the partner email says", () => {
  const before = loadAt("2026-12-31T04:59:00.000Z");
  const after = loadAt("2026-12-31T05:00:01.000Z");
  for (const id of ["amex-platinum", "amex-aeroplan", "cobalt"]) {
    assert.ok(before.getFinlyRebate(id, REBATE_LINK), `${id} before`);
    assert.equal(after.getFinlyRebate(id, REBATE_LINK), null, `${id} after`);
  }
});

test("no rebate is shown when the link is not a FinlyWealth rebate page", () => {
  const { getFinlyRebate } = loadAt("2026-12-25T17:00:00.000Z");
  assert.equal(getFinlyRebate("scotia-gold", "https://www.scotiabank.com/gold"), null);
});
