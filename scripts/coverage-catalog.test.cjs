const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");

test("coverage uses one projected read and preserves detail display fields", async (t) => {
  const env = process.env;
  const urlKey = "NEXT_PUBLIC_SUPABASE_URL";
  const anonKey = "NEXT_PUBLIC_SUPABASE_ANON_KEY";
  const previous = [[urlKey, env[urlKey]], [anonKey, env[anonKey]]];
  t.after(() => {
    for (const [key, value] of previous) {
      if (value === undefined) delete env[key];
      else env[key] = value;
    }
  });
  env[urlKey] = "https://catalog.invalid";
  env[anonKey] = "test-only";
  const rows = [
    { id: "Amex-cobalt", name: "Alias", annual_fee: 15, is_active: true },
    { id: "pc-world-elite", name: "PC", annual_fee: 999, is_active: null },
    { id: "db-only", name: "New", issuer: "Issuer", annual_fee: 0, img: "/img",
      bank_url: "https://www.canadiantire.ca/en/credit-services/triangle-mastercard.html" },
    { id: "retired", is_active: false },
  ];
  const reads = [];
  t.mock.method(globalThis, "fetch", async (input) => {
    const params = new URL(input.url ?? input).searchParams;
    reads.push(params);
    const id = params.get("id")?.slice(3);
    const data = id ? rows.filter((r) => r.id === id && r.is_active !== false) : rows;
    return Response.json(data);
  });
  // Node's test runner has no Next.js incremental cache. Model a successful
  // cache fill and explicit invalidation without sharing mutable fixture rows.
  let cached;
  t.mock.method(require("next/cache"), "unstable_cache", (read, keys, options) => {
    assert.ok(keys.includes(env[urlKey]));
    assert.equal(options.revalidate, 3600);
    assert.ok(options.tags.includes("card-catalog"));
    return async () => {
      if (!cached) cached = await read();
      return structuredClone(cached);
    };
  });
  const { getCoverageCardLookup, getCard } = loadTs("src/lib/cardDetail.ts");
  const find = await getCoverageCardLookup();
  const ids = ["cobalt", "pc-world-elite", "db-only", "retired", "missing", "td-aeroplan"];
  for (const id of ids) find(id);
  assert.equal(reads.length, 1);
  assert.equal(reads[0].has("id"), false);
  assert.notEqual(reads[0].get("select"), "*");
  assert.equal(find("cobalt").id, "Amex-cobalt");
  assert.equal(find("db-only").annualFee, 0);
  assert.equal(find("retired"), null);
  for (const id of ids) {
    const detail = await getCard(id);
    const summary = find(id);
    assert.equal(Boolean(summary), Boolean(detail), id);
    if (!detail) continue;
    for (const key of ["id", "name", "issuer", "annualFee", "img", "bankUrl"]) {
      assert.equal(summary[key], detail[key], id + " " + key);
    }
  }
  rows[2].annual_fee = 42;
  const before = reads.length;
  assert.equal((await getCoverageCardLookup())("db-only").annualFee, 0);
  assert.equal(reads.length, before);
  cached = undefined; // Simulate expiration or catalogue invalidation.
  assert.equal((await getCoverageCardLookup())("db-only").annualFee, 42);
  delete env[urlKey];
  const offline = await getCoverageCardLookup();
  assert.equal(offline("db-only"), null);
  assert.ok(offline("td-aeroplan"));
});
