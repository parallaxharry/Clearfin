// Run after publishing, e.g. node scripts/indexnow.mjs /about /credit-cards/triangle
import { readFile, readdir } from "node:fs/promises";

const host = "www.clearfin.ca";
const root = "https://" + host;
const paths = [...new Set(process.argv.slice(2))];
if (!paths.length || paths.length > 100 || paths.some(path => !/^\/[a-zA-Z0-9/-]*$/.test(path) || path.includes("//"))) {
  throw Error("Supply 1–100 public ClearFin paths starting with /");
}

const dir = new URL("../public/", import.meta.url);
const keys = (await readdir(dir)).filter(name => /^[a-f0-9]{32}\.txt$/.test(name));
if (keys.length !== 1) throw Error("Expected one IndexNow proof file");
const key = keys[0].slice(0, -4);
async function read(path) {
  const response = await fetch(root + path, { redirect: "error", signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error("ClearFin returned " + response.status);
  return response.text();
}
if ((await readFile(new URL(keys[0], dir), "utf8")).trim() !== key ||
    (await read("/" + keys[0])).trim() !== key) throw Error("Verify the deployed IndexNow proof file");
const sitemap = await read("/sitemap.xml");
const urlList = paths.map(path => path === "/" ? root : root + path);
if (urlList.some(url => !sitemap.includes("<loc>" + url + "</loc>"))) {
  throw Error("Only canonical URLs in the production sitemap can be submitted");
}
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", redirect: "error", signal: AbortSignal.timeout(30000),
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, urlList }),
});
console.log("IndexNow", response.status, urlList.length, "URLs", response.status === 202 ? "pending verification" : "");
if (![200, 202].includes(response.status)) process.exitCode = 1;
