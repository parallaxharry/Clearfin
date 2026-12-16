// Test helper: load a TypeScript module from src/ for node --test, resolving
// "@/x" (→ src/x) and relative imports recursively. node:* and packages go to require.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const cache = new Map();

function resolveFile(base) {
  for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
    const candidate = base + ext;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function loadAbsolute(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const source = fs.readFileSync(file, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const module = { exports: {} };
  cache.set(file, module);
  const localRequire = (specifier) => {
    let target = null;
    if (specifier.startsWith("@/")) target = resolveFile(path.join(root, "src", specifier.slice(2)));
    else if (specifier.startsWith(".")) target = resolveFile(path.resolve(path.dirname(file), specifier));
    return target ? loadAbsolute(target) : require(specifier);
  };
  vm.runInNewContext(compiled, { module, exports: module.exports, require: localRequire, console, process }, { filename: file });
  return module.exports;
}

function loadTs(relativePath) {
  return loadAbsolute(path.join(root, relativePath));
}

module.exports = { loadTs };
