import { STORES } from "./stores";
import { CATEGORIES } from "./types";

const NETWORKS = ["visa", "mastercard", "amex"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;

/** Problems with one content/rewards file, as readable strings; [] when valid. */
export function validateRules(raw: unknown, fileName: string): string[] {
  const f = (raw ?? {}) as Record<string, any>;
  const out: string[] = [];
  const bad = (msg: string) => out.push(`${fileName}: ${msg}`);

  if (typeof f.id !== "string" || `${f.id}.json` !== fileName) bad("id must match the file name");
  for (const key of ["name", "issuer"]) if (typeof f[key] !== "string" || !f[key]) bad(`${key} is required`);
  if (!NETWORKS.includes(f.network)) bad(`network must be one of ${NETWORKS.join(", ")}`);
  if (f.reward !== "cash" && f.reward !== "points") bad("reward must be cash or points");
  if (f.reward === "points" && !(num(f.pointValueCents) && f.pointValueCents > 0)) bad("points cards need pointValueCents");
  if (!num(f.fee?.annual) || (f.fee?.quebec !== undefined && !num(f.fee.quebec))) bad("fee.annual (and optional fee.quebec) must be dollars");

  const earn = Array.isArray(f.earn) ? f.earn : [];
  if (!earn.length) bad("earn rules are required");
  earn.forEach((r: Record<string, any>, i: number) => {
    const at = `earn[${i}]`;
    if (num(r.percent) === num(r.points)) bad(`${at}: give exactly one of percent or points`);
    const kinds = [r.categories, r.stores, r.choose].filter((x) => x !== undefined).length;
    if (kinds !== 1) bad(`${at}: give exactly one of categories, stores or choose`);
    for (const c of r.categories ?? []) if (c !== "all" && !CATEGORIES.includes(c)) bad(`${at}: unknown category "${c}"`);
    for (const c of r.from ?? []) if (!CATEGORIES.includes(c)) bad(`${at}: unknown category "${c}"`);
    if (r.choose !== undefined && !(Number.isInteger(r.choose) && r.choose > 0 && (r.from?.length ?? 0) >= r.choose)) bad(`${at}: choose needs a from list at least that long`);
    for (const s of [...(r.stores ?? []), ...(r.excludeStores ?? [])]) if (!STORES[s]) bad(`${at}: unknown store "${s}"`);
    if (r.cap !== undefined && !(num(r.cap.spend) && r.cap.spend > 0 && (r.cap.per === "month" || r.cap.per === "year"))) bad(`${at}: cap needs spend dollars and per month or year`);
  });
  const pools = new Map<string, string>();
  earn.forEach((r: Record<string, any>, i: number) => {
    if (r.pool === undefined) return;
    const cap = JSON.stringify(r.cap ?? null);
    if (typeof r.pool !== "string" || !r.cap) bad(`earn[${i}]: pool needs a name and a cap`);
    else if (pools.has(r.pool) && pools.get(r.pool) !== cap) bad(`earn[${i}]: every rule in pool "${r.pool}" must state the same cap`);
    else pools.set(r.pool, cap);
  });
  if (!earn.some((r: Record<string, any>) => r.categories?.includes("all") && !r.cap)) bad('needs an uncapped rule with categories ["all"] for everything else');

  if (f.valuation !== undefined && (typeof f.valuation !== "string" || !f.valuation.trim())) bad("missing valuation explanation");
  if (f.nextFee !== undefined && (!num(f.nextFee?.annual) || !DATE.test(f.nextFee?.effective ?? "") ||
      !Number.isFinite(Date.parse(f.nextFee.effective)))) bad("invalid scheduled fee");
  if (f.accountCap !== undefined && (!num(f.accountCap) || !f.accountCap ||
      earn.length !== 2 || earn[0]?.cap?.spend !== f.accountCap || earn[0]?.cap?.per !== "year" ||
      !earn[1]?.categories?.includes("all"))) bad("account cap needs a single annual bonus and base tier");

  const sources = Array.isArray(f.sources) ? f.sources : [];
  if (!sources.length || sources.some((s: Record<string, any>) => typeof s?.url !== "string" || !s.url.startsWith("https://") || !DATE.test(s?.checked ?? "")))
    bad("needs at least one source with an https url and a checked date (YYYY-MM-DD)");
  return out;
}
