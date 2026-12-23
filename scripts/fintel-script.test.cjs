const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function loadModule(relativePath, globals = {}, overrides = {}) {
  const source = fs.readFileSync(path.join(root, relativePath), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module, exports: module.exports,
    require: (name) => Object.hasOwn(overrides, name) ? overrides[name] : require(name),
    console, Event, URL, ...globals,
  }, { filename: relativePath });
  return module.exports;
}

function fixture({ analytics, marketing, hostname = "www.clearfin.ca" } = {}) {
  const values = new Map();
  if (analytics) values.set("clearfin-analytics-consent", analytics);
  if (marketing) values.set("clearfin-marketing-consent", marketing);
  const listeners = new Map();
  const inserted = [];
  let reloads = 0;
  const window = {
    location: { hostname, pathname: "/", reload() { reloads++; } },
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    addEventListener(name, fn) { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(fn); },
    removeEventListener(name, fn) { listeners.get(name)?.delete(fn); },
    dispatchEvent(event) { for (const fn of listeners.get(event.type) ?? []) fn(event); },
  };
  const document = {
    createElement: () => ({ remove() {} }),
    head: { appendChild(element) { inserted.push(element); } },
  };
  const globals = { window, document };
  const consent = loadModule("src/lib/trackingConsent.ts", globals);
  const fintel = loadModule("src/lib/fintelScript.ts", globals, { "./trackingConsent": consent });
  consent.subscribeToConsent(fintel.syncFintelScript);
  return { window, consent, fintel, inserted, reloads: () => reloads };
}

test("first-time, declined and analytics-only visitors never load Fintel", () => {
  for (const opts of [{}, { marketing: "denied" }, { analytics: "granted" }, { analytics: "granted", marketing: "denied" }]) {
    const f = fixture(opts);
    f.fintel.syncFintelScript();
    assert.equal(f.inserted.length, 0);
    assert.equal(f.window.fcstat, undefined);
  }
});

test("advertising consent loads Fintel's script once with publisher 28948 and page views on", () => {
  const f = fixture();
  f.consent.saveConsent("denied", "granted");
  f.fintel.syncFintelScript();
  f.fintel.syncFintelScript();
  assert.equal(f.inserted.length, 1);
  assert.equal(f.inserted[0].src, "https://script.cdn.fintelconnect.com/pts.js");
  assert.equal(f.inserted[0].defer, true);
  assert.deepEqual(JSON.parse(JSON.stringify(f.window.fcstat.q)), [{ 0: 28948, 1: { pageView: true } }]);
});

test("returning visitor with advertising consent loads it on first sync", () => {
  const f = fixture({ marketing: "granted" });
  f.fintel.syncFintelScript();
  assert.equal(f.inserted.length, 1);
});

test("never loads outside clearfin.ca (previews, localhost)", () => {
  for (const hostname of ["localhost", "clearfin-git-x.vercel.app"]) {
    const f = fixture({ marketing: "granted", hostname });
    f.fintel.syncFintelScript();
    assert.equal(f.inserted.length, 0);
  }
});

test("withdrawing advertising consent after loading reloads the page so the script is gone", () => {
  const f = fixture({ marketing: "granted" });
  f.fintel.syncFintelScript();
  f.consent.saveConsent("granted", "denied");
  assert.equal(f.reloads(), 1);
});

test("withdrawing before it ever loaded does not reload", () => {
  const f = fixture({ marketing: "denied" });
  f.fintel.syncFintelScript();
  f.consent.saveConsent("denied", "denied");
  assert.equal(f.reloads(), 0);
});

test("a page change re-runs Fintel's loaded script with page views on", () => {
  const f = fixture({ marketing: "granted" });
  f.fintel.syncFintelScript();
  const calls = [];
  f.window.fcstat = (...args) => calls.push(JSON.parse(JSON.stringify(args))); // pts.js replaces the queue on load
  f.fintel.trackFintelPage("/credit-cards/cobalt");
  f.fintel.trackFintelPage("/credit-cards/cobalt"); // same page again: no duplicate
  f.fintel.trackFintelPage("/compare");
  assert.deepEqual(calls, [[28948, { pageView: true }], [28948, { pageView: true }]]);
});

test("page changes do nothing before Fintel's script has loaded or without consent", () => {
  const f = fixture({ marketing: "granted" });
  f.fintel.syncFintelScript();
  f.fintel.trackFintelPage("/compare"); // still the queue stub: initial call already queued
  assert.equal(f.window.fcstat.q.length, 1);
  const g = fixture({ marketing: "denied" });
  g.fintel.trackFintelPage("/compare");
  assert.equal(g.window.fcstat, undefined);
});
