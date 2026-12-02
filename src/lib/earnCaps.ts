/**
 * card_catalog.earn_caps.reward_caps entries were written over time in many
 * shapes (category / cap_type / type, description / cap_description / details,
 * cap_amount / spend_limit_cad / spending_cap ...). This turns any of them into
 * a displayable { title, text }, or null when the entry says nothing useful —
 * so the page never renders an empty "Earning cap" box.
 */

type Raw = Record<string, unknown>;

export interface DisplayCap {
  title: string;
  text: string;
}

const str = (v: unknown): string | null => {
  if (typeof v === "string" && v.trim()) return v.trim();
  if (Array.isArray(v)) {
    const parts = v.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean);
    return parts.length ? parts.join(", ") : null;
  }
  return null;
};

const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;

const pick = (o: Raw, keys: string[]) => {
  for (const k of keys) {
    const s = str(o[k]);
    if (s) return s;
  }
  return null;
};

const pickNum = (o: Raw, keys: string[]) => {
  for (const k of keys) {
    const n = num(o[k]);
    if (n !== null) return n;
  }
  return null;
};

const humanize = (s: string) =>
  s.replace(/_/g, " ").replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());

/** "annual" -> "each year", "monthly (first 6 months only)" -> "each month (first 6 months only)". */
const PERIOD_WORDS: [RegExp, string][] = [
  [/^calendar[\s_]year/i, "each calendar year"],
  [/^(card|cardmember)[\s_]year/i, "each cardmember year"],
  [/^account[\s_]year/i, "each account year"],
  [/^(annual(ly)?|yearly|year)/i, "each year"],
  [/^(monthly|month)/i, "each month"],
  [/^(statement|billing)[\s_](period|cycle)/i, "each statement period"],
  [/^quarter(ly)?/i, "each quarter"],
];

const periodText = (o: Raw) => {
  const p = pick(o, ["period", "cap_period", "reset_period", "cap_reset"]);
  if (!p) return null;
  for (const [re, words] of PERIOD_WORDS) {
    const m = p.match(re);
    if (m) return `${words}${p.slice(m[0].length).replace(/_/g, " ")}`.replace(/\s+/g, " ").trim();
  }
  return /^(per|each)\s/i.test(p) ? p : `per ${humanize(p).toLowerCase()}`;
};

const money = (n: number) => `$${n.toLocaleString("en-CA")}`;

/** "No published spending cap" and similar are not caps — hide them. */
const NOT_A_CAP = /^(no (published )?(spending |earning )?(cap|limit)s?|none|n\/a|unlimited|no cap)\.?$/i;

export function displayCap(raw: unknown): DisplayCap | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Raw;

  const title = pick(o, ["category", "categories", "applies_to", "type", "cap_type"]);
  const written = pick(o, ["description", "cap_description", "details", "notes", "constraints"]);

  if (written) {
    if (NOT_A_CAP.test(written)) return null;
    return { title: title ? humanize(title) : "Earning cap", text: written };
  }

  // No sentence stored: build one from the structured fields, if there are any.
  const rate = pick(o, ["earn_rate", "accelerated_rate", "reward_rate", "rate"]);
  const after = pick(o, ["post_cap_rate", "after_cap_rate", "base_rate_after_cap", "effect_after_cap", "after_threshold"]);
  const period = periodText(o);
  const unit = pick(o, ["cap_currency", "unit"]);
  const isPoints = unit ? /point/i.test(unit) : false;
  const capKeys = ["spend_limit_cad", "spending_cap", "spend_cap", "cap_amount_cad", "annual_limit_cad", "cap_amount", "annual_limit", "limit", "cap", "value"];
  const spend = pickNum(o, capKeys);
  const spendWords = spend === null ? pick(o, capKeys) : null; // e.g. "$500 per category per statement cycle"
  const reward = pickNum(o, ["max_reward_cad", "annual_cashback_cap", "accelerated_cash_back_cap", "cap_amount_points"]);
  const rewardWords = reward === null ? pick(o, ["maximum_reward"]) : null;

  let sentence: string | null = null;
  const lead = rate ? `${rate} on` : "The bonus rate applies to";
  if (spend !== null) {
    const amount = isPoints ? `${spend.toLocaleString("en-CA")} points` : money(spend);
    sentence = `${lead} the first ${amount} in purchases${period ? ` ${period}` : ""}`;
  } else if (spendWords) {
    sentence = `${lead} up to ${spendWords.replace(/^up to\s+/i, "")}`;
  } else if (reward !== null) {
    sentence = `Rewards are capped at ${money(reward)}${period ? ` ${period}` : ""}`;
  } else if (rewardWords) {
    sentence = `Capped at ${rewardWords}`;
  }
  if (!sentence) return null; // nothing concrete to say
  const parts = [sentence];
  if (after) parts.push(`then ${after.replace(/^then\s+/i, "").replace(/^earn rate reduces/i, "the earn rate drops")}`);

  return {
    title: title ? humanize(title) : "Earning cap",
    text: `${parts.join(", ")}.`.replace(/\.\.$/, "."),
  };
}

export function displayCaps(caps: unknown): DisplayCap[] {
  if (!Array.isArray(caps)) return [];
  return caps.map(displayCap).filter((c): c is DisplayCap => c !== null);
}
