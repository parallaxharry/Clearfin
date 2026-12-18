import fs from "node:fs";
import path from "node:path";
import type { CardRules } from "./types";
import { validateRules } from "./validate";

/*
 * Card rule files are content/rewards/<card-id>.json, read at build time on
 * the server and passed to the tools as props. Any invalid file throws, which
 * fails the build, so a typo can never quietly change a ranking.
 */
export function loadRewardDir(dir: string): CardRules[] {
  if (!fs.existsSync(dir)) return [];
  const problems: string[] = [];
  const cards: CardRules[] = [];
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    let raw: unknown;
    try {
      raw = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    } catch (error) {
      problems.push(`${name}: not valid JSON (${(error as Error).message})`);
      continue;
    }
    const errors = validateRules(raw, name);
    if (errors.length) problems.push(...errors);
    else cards.push(raw as CardRules);
  }
  if (problems.length) throw new Error(`Invalid rewards data:\n- ${problems.join("\n- ")}`);
  return cards;
}

export function feeAsOf(card: CardRules, day: string): CardRules {
  if (!card.nextFee || day < card.nextFee.effective) return card;
  const { nextFee, ...current } = card;
  return { ...current, fee: { ...current.fee, annual: nextFee.annual } };
}

/** All rule files in content/rewards. */
export function loadRewardCards(): CardRules[] {
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Toronto" }).format(new Date());
  return loadRewardDir(path.join(process.cwd(), "content/rewards")).map(card => feeAsOf(card, day));
}
