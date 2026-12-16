import fs from "node:fs";
import path from "node:path";
import type { CoverageFile } from "@/lib/coverageModel";
import { validateCoverageFile } from "@/lib/coverageValidate";

/*
 * Coverage files are content/coverage/<slug>.json, one per card, read at build
 * time. Any invalid file throws, which fails the build. See
 * docs/superpowers/specs/2026-12-15-card-coverage-checker-design.md.
 */

const COVERAGE_DIR = path.join(process.cwd(), "content/coverage");

export function loadCoverageDir(dir: string, today: Date = new Date()): CoverageFile[] {
  if (!fs.existsSync(dir)) return [];
  const problems: string[] = [];
  const loaded: CoverageFile[] = [];

  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    let raw: unknown;
    try {
      raw = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    } catch (error) {
      problems.push(`${name}: not valid JSON (${(error as Error).message})`);
      continue;
    }
    const errors = validateCoverageFile(raw, name, today);
    if (errors.length) problems.push(...errors);
    else loaded.push(raw as CoverageFile);
  }

  const seen = new Map<string, string>();
  for (const file of loaded) {
    const other = seen.get(file.cardId);
    if (other) problems.push(`${file.slug}.json: duplicate cardId "${file.cardId}" (also in ${other}.json)`);
    else seen.set(file.cardId, file.slug);
  }

  if (problems.length) throw new Error(`Invalid coverage data:\n- ${problems.join("\n- ")}`);
  return loaded;
}

let memo: CoverageFile[] | null = null;
export function getAllCoverage(): CoverageFile[] {
  memo ??= loadCoverageDir(COVERAGE_DIR);
  return memo;
}

export function getCoverageBySlug(slug: string): CoverageFile | null {
  const wanted = slug.toLowerCase();
  return getAllCoverage().find((file) => file.slug === wanted) ?? null;
}

export function getCoverageByCardId(cardId: string): CoverageFile | null {
  return getAllCoverage().find((file) => file.cardId === cardId) ?? null;
}

export function assertCardIdsExist(files: CoverageFile[], activeIds: string[]): void {
  const active = new Set(activeIds);
  const unknown = files.filter((file) => !active.has(file.cardId)).map((file) => `unknown cardId: ${file.cardId} (${file.slug}.json)`);
  if (unknown.length) throw new Error(`Coverage files name cards not in the catalogue:\n- ${unknown.join("\n- ")}`);
}
