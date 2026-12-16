import { SITUATIONS } from "@/lib/coverageModel";

/*
 * Checks one parsed content/coverage/*.json file. Returns every problem found,
 * each prefixed with the file name; [] means valid. Catalogue membership and
 * cross-file uniqueness are checked in coverageFiles.ts.
 */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const RESERVED_SLUGS = new Set(["situation"]);
const SITUATION_SLUGS = new Set<string>(SITUATIONS.map((s) => s.slug));

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

function validDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const m = DATE.exec(value);
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return date.getUTCMonth() === Number(m[2]) - 1 && date.getUTCDate() === Number(m[3]) ? date : null;
}

const isHttps = (v: unknown) => typeof v === "string" && /^https:\/\/\S+$/.test(v);

function checkLabelValues(value: unknown, where: string, errors: string[]) {
  if (!Array.isArray(value) || value.some((x) => !isObj(x) || !isText(x.label) || !isText(x.value)))
    errors.push(`${where} must be a list of {label, value}`);
}

function checkIncluded(entry: Obj, where: string, errors: string[]) {
  if (!isText(entry.summary)) errors.push(`${where}.summary is required`);
  if (entry.headlineLimit !== undefined && !(typeof entry.headlineLimit === "number" && entry.headlineLimit > 0))
    errors.push(`${where}.headlineLimit must be a positive number`);
  checkLabelValues(entry.limits, `${where}.limits`, errors);
  if (!isText(entry.whoIsCovered)) errors.push(`${where}.whoIsCovered is required`);
  if (!Array.isArray(entry.exclusions) || entry.exclusions.some((x) => !isText(x)))
    errors.push(`${where}.exclusions must be a list of text`);

  const questions = entry.questions;
  if (!Array.isArray(questions) || questions.length === 0) {
    errors.push(`${where} needs at least one question`);
  } else {
    const ids = new Set<string>();
    questions.forEach((q, qi) => {
      const qWhere = `${where}.questions[${qi}]`;
      if (!isObj(q) || !isText(q.id) || !isText(q.ask) || !Array.isArray(q.options) || q.options.length < 2) {
        errors.push(`${qWhere} needs id, ask and at least two options`);
        return;
      }
      if (ids.has(q.id)) errors.push(`${where} has duplicate question id "${q.id}"`);
      ids.add(q.id);
      q.options.forEach((o, oi) => {
        const oWhere = `${qWhere}.options[${oi}]`;
        if (!isObj(o) || !isText(o.label) || !["ok", "check", "fail"].includes(o.result as string)) {
          errors.push(`${oWhere} needs a label and result ok|check|fail`);
        } else if (o.result !== "ok" && !isText(o.why)) {
          errors.push(`${oWhere} (${o.result}) needs a why citing the certificate`);
        }
      });
    });
  }

  const claims = entry.claims;
  if (!isObj(claims)) {
    errors.push(`${where}.claims is required`);
  } else {
    checkLabelValues(claims.phone, `${where}.claims.phone`, errors);
    if (!isText(claims.reportWithin)) errors.push(`${where}.claims.reportWithin is required`);
    if (!Array.isArray(claims.keep) || claims.keep.some((x) => !isText(x)))
      errors.push(`${where}.claims.keep must be a list of text`);
  }
}

export function validateCoverageFile(raw: unknown, fileName: string, today: Date): string[] {
  const errors: string[] = [];
  if (!isObj(raw)) return [`${fileName}: file must be a JSON object`];

  if (!isText(raw.slug) || !SLUG.test(raw.slug)) errors.push("slug must be lowercase letters, digits and hyphens");
  else if (RESERVED_SLUGS.has(raw.slug)) errors.push(`slug is reserved: "${raw.slug}"`);
  else if (raw.slug !== fileName.replace(/\.json$/, "")) errors.push("slug must match file name");

  if (!isText(raw.cardId)) errors.push("cardId is required");

  const checked = validDate(raw.checkedAt);
  if (!checked) errors.push("checkedAt must be a real date, YYYY-MM-DD");
  else if (checked.getTime() > Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
    errors.push("checkedAt is in the future");

  const cert = raw.certificate;
  if (!isObj(cert)) {
    errors.push("certificate is required");
  } else {
    if (!isHttps(cert.url)) errors.push("certificate.url must be an https URL");
    for (const key of ["title", "version", "insurer"]) if (!isText(cert[key])) errors.push(`certificate.${key} is required`);
    if (cert.quebecUrl !== null && cert.quebecUrl !== undefined && !isHttps(cert.quebecUrl))
      errors.push("certificate.quebecUrl must be an https URL or null");
  }

  const coverages = raw.coverages;
  if (!isObj(coverages) || Object.keys(coverages).length === 0) {
    errors.push("no coverages listed");
  } else {
    for (const [key, entry] of Object.entries(coverages)) {
      const where = `coverages.${key}`;
      if (!SITUATION_SLUGS.has(key)) { errors.push(`unknown situation "${key}"`); continue; }
      if (!isObj(entry)) { errors.push(`${where} must be an object`); continue; }
      if (!isText(entry.refs)) errors.push(`${where}.refs is required`);
      if (entry.status === "included") checkIncluded(entry, where, errors);
      else if (entry.status !== "not-included") errors.push(`${where}.status must be included or not-included`);
    }
  }

  return errors.map((message) => `${fileName}: ${message}`);
}
