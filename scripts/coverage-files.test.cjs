const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { loadTs } = require("./load-ts.cjs");

const files = loadTs("src/lib/coverageFiles.ts");
const TODAY = new Date("2026-12-15T12:00:00Z");

function card(slug, cardId) {
  return {
    slug,
    cardId,
    checkedAt: "2026-12-10",
    certificate: { url: "https://example.com/c.pdf", title: "C", version: "1", insurer: "I", quebecUrl: null },
    coverages: { "rental-car": { status: "not-included", refs: "Not listed" } },
  };
}

function tempDir(entries) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "clearfin-coverage-"));
  for (const [name, body] of Object.entries(entries))
    fs.writeFileSync(path.join(dir, name), typeof body === "string" ? body : JSON.stringify(body));
  return dir;
}

test("valid dir loads 2 files", () => {
  const dir = tempDir({ "a.json": card("a", "A"), "b.json": card("b", "B") });
  assert.equal(files.loadCoverageDir(dir, TODAY).length, 2);
});

test("invalid file throws naming it", () => {
  const dir = tempDir({ "a.json": card("a", "A"), "bad.json": { ...card("bad", "B"), checkedAt: "x" } });
  assert.throws(() => files.loadCoverageDir(dir, TODAY), /bad\.json/);
});

test("duplicate cardId throws", () => {
  const dir = tempDir({ "a.json": card("a", "Same"), "b.json": card("b", "Same") });
  assert.throws(() => files.loadCoverageDir(dir, TODAY), /duplicate cardId/);
});

test("malformed JSON throws naming the file", () => {
  const dir = tempDir({ "broken.json": "{ nope" });
  assert.throws(() => files.loadCoverageDir(dir, TODAY), /broken\.json/);
});

test("non-.json files are ignored", () => {
  const dir = tempDir({ "a.json": card("a", "A"), "notes.md": "# hi" });
  assert.equal(files.loadCoverageDir(dir, TODAY).length, 1);
});

test("missing dir → []", () => {
  assert.equal(files.loadCoverageDir(path.join(os.tmpdir(), "no-such-coverage-dir-x"), TODAY).length, 0);
});

test("assertCardIdsExist throws for an unknown cardId", () => {
  assert.throws(() => files.assertCardIdsExist([card("a", "x")], ["y"]), /unknown cardId: x/);
  assert.doesNotThrow(() => files.assertCardIdsExist([card("a", "y")], ["y"]));
});
