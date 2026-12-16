// Lists coverage files due for recheck (checkedAt 10+ months ago).
// Pages go to "Being rechecked" at 12 months (src/lib/coverageModel.ts).
import fs from "node:fs";
import path from "node:path";

const DUE_MONTHS = 10;
const dir = path.join(process.cwd(), "content/coverage");
const now = new Date();

function ageMonths(checkedAt) {
  const [y, m, d] = checkedAt.split("-").map(Number);
  let months = (now.getUTCFullYear() - y) * 12 + (now.getUTCMonth() + 1 - m);
  if (now.getUTCDate() < d) months -= 1;
  return months;
}

const due = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  .filter((name) => name.endsWith(".json"))
  .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")))
  .map((file) => ({ slug: file.slug, checkedAt: file.checkedAt, months: ageMonths(file.checkedAt) }))
  .filter((file) => file.months >= DUE_MONTHS)
  .sort((a, b) => b.months - a.months);

if (due.length === 0) console.log("No coverage files due for recheck.");
for (const file of due) console.log(`${file.slug}  ${file.checkedAt}  ${file.months} months`);
