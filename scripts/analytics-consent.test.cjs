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

function setup(saved) {
  const storage = new Map();
  const scripts = [], posts = [], removed = [];
  const window = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  const globals = {
    window,
    document: {
      get cookie() { return "_ga=old; _ga_ABC123=old; keep=ok"; },
      set cookie(value) { removed.push(value); },
      createElement: () => ({ remove() {} }),
      head: { appendChild: tag => scripts.push(tag) },
    },
    fetch: async (url, init) => posts.push([url, JSON.parse(init.body)]),
  };
  const consent = loadModule("src/lib/trackingConsent.ts", globals);
  if (saved) storage.set(consent.ANALYTICS_CONSENT_KEY, saved);
  const modules = { "./trackingConsent": consent };
  const ga = loadModule("src/lib/googleAnalytics.ts", globals, modules);
  const events = loadModule("src/lib/gaEvents.ts", globals, {
    ...modules, "./googleAnalytics": ga, "./metaPixel": { trackMetaAction() {} },
  });
  consent.subscribeToConsent(ga.syncGoogleAnalytics);
  ga.syncGoogleAnalytics();
  const commands = name => (window.dataLayer || []).filter(args => args[0] === name);
  return { consent, ga, window, storage, commands, scripts, posts, removed,
    click: () => events.trackIssuerClick("triangle", "comparison") };
}

test("undecided, rejected and marketing-only choices never load GA or log issuer clicks", () => {
  const f = setup();
  f.click();
  f.consent.saveConsent("denied", "denied");
  f.click();
  f.consent.saveConsent("denied", "granted");
  f.click();
  assert.equal(f.scripts.length + f.posts.length, 0);
});

test("grant configures once per property and withdrawal stops both analytics paths", () => {
  const f = setup();
  f.consent.saveConsent("granted", "denied");
  f.ga.syncGoogleAnalytics();
  assert.equal(f.scripts.length, 1);
  f.scripts[0].onload();
  f.click();
  assert.equal(f.commands("config").length, 2);
  assert.equal(f.commands("event").length, 1);
  assert.deepEqual(f.posts, [["/api/track-click", { cardId: "triangle" }]]);
  f.consent.saveConsent("denied", "denied");
  f.click();
  assert.equal(f.commands("event").length, 1);
  assert.equal(f.posts.length, 1);
  for (const config of f.commands("config")) assert.equal(f.window["ga-disable-" + config[1]], true);
  assert.ok(f.removed.some(x => x.startsWith("_ga_ABC123=")));
  assert.ok(!f.removed.some(x => x.startsWith("keep=")));
  f.consent.saveConsent("granted", "denied");
  f.click();
  assert.equal(f.commands("event").length, 2);
  assert.equal(f.commands("config").length, 2);
  assert.equal(f.scripts.length, 1);
});

test("withdrawal during download suppresses configuration and replay", () => {
  const f = setup("granted");
  f.consent.saveConsent("denied", "denied");
  f.scripts[0].onload();
  f.click();
  assert.equal(f.commands("config").length + f.posts.length, 0);
  f.consent.saveConsent("granted", "denied");
  assert.equal(f.commands("event").length, 0);
  assert.equal(f.commands("config").length, 2);
});

test("another tab clearing consent disables both destinations", () => {
  const f = setup("granted");
  f.scripts[0].onload();
  f.storage.clear();
  f.window.dispatchEvent(Object.assign(new Event("storage"), { key: null }));
  f.click();
  assert.equal(f.posts.length + f.commands("event").length, 0);
  assert.equal(f.ga.analyticsReady(), false);
});

test("no static analytics tag or component-level click POST", () => {
  for (const file of ["app/layout", "components/TrackedApplyLink", "components/CompareSection",
    "components/InteractiveTool", "components/TopPicks"]) {
    const source = fs.readFileSync(path.join(root, "src", file + ".tsx"), "utf8");
    assert.doesNotMatch(source, /googletagmanager|\/api\/track-click/);
    if (file.startsWith("components/")) assert.match(source, /trackIssuerClick\(/);
  }
});
