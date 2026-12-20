const assert = require("node:assert/strict");
const test = require("node:test");
const { loadTs } = require("./load-ts.cjs");

const m = loadTs("src/lib/chatModel.ts");
const plain = (v) => JSON.parse(JSON.stringify(v));
const err = (status, message) => Object.assign(new Error(message), { status });

test("model order: configured model first, then gpt-6-luna, then gpt-4o-mini, no duplicates", () => {
  assert.deepEqual(plain(m.chatModels(undefined)), ["gpt-6-luna", "gpt-4o-mini"]);
  assert.deepEqual(plain(m.chatModels("gpt-6.1-terra")), ["gpt-6.1-terra", "gpt-6-luna", "gpt-4o-mini"]);
  assert.deepEqual(plain(m.chatModels(" gpt-4o-mini ")), ["gpt-4o-mini", "gpt-6-luna"]);
});

test("the retired gpt-5-mini is never tried", () => {
  assert.ok(!m.chatModels(undefined).includes("gpt-5-mini"));
});

test("gpt-6-luna needs reasoning_effort none for tool calls on Chat Completions", () => {
  assert.deepEqual(plain(m.modelParams("gpt-6-luna")), { reasoning_effort: "none" });
  assert.deepEqual(plain(m.modelParams("gpt-4o-mini")), {});
});

test("falls through retired or not-enabled models and reports which model answered", async () => {
  const tried = [];
  const create = async (params) => {
    tried.push(params.model);
    if (params.model === "a") throw err(404, "The model `a` has been deprecated");
    if (params.model === "b") throw err(403, "Project does not have access to model `b`");
    return "stream-from-" + params.model;
  };
  const r = await m.createWithFallback(create, { messages: [] }, ["a", "b", "gpt-4o-mini"]);
  assert.deepEqual(tried, ["a", "b", "gpt-4o-mini"]);
  assert.equal(r.result, "stream-from-gpt-4o-mini");
  assert.equal(r.model, "gpt-4o-mini");
});

test("other errors (no credits, rate limit) are thrown at once, not retried", async () => {
  const tried = [];
  const create = async (params) => { tried.push(params.model); throw err(429, "You have no credits remaining"); };
  await assert.rejects(() => m.createWithFallback(create, {}, ["x", "y"]), /no credits/);
  assert.deepEqual(tried, ["x"]);
});

test("throws the last model error when every model is unavailable", async () => {
  const create = async (params) => { throw err(404, `model ${params.model} not found`); };
  await assert.rejects(() => m.createWithFallback(create, {}, ["x", "y"]), /model y/);
});
