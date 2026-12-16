# Card Coverage Checker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/coverage/...` pages where a cardholder answers a few questions and gets their card's insurance verdict, conditions and claims steps, built from one verified JSON file per card.

**Architecture:**
- Coverage facts live in `content/coverage/<slug>.json`.
- A pure model module (`coverageModel.ts`) does three jobs: it lists the situations, evaluates answers, checks freshness and ranks alternatives.
- A pure validator (`coverageValidate.ts`) and an fs loader (`coverageFiles.ts`) read and check every file at build time. Any invalid file fails the build.
- Static App Router pages render all facts server-side. A small client component only picks which result to show.
- Card detail pages read their insurance section from the same files when a file exists.

**Tech Stack:**
- Next.js 16.2.4 (App Router, Turbopack), React 19, TypeScript 5.
- Tests use `node --test` over `scripts/*.test.cjs`, with TS transpiled via `typescript` (the existing repo pattern).
- No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-15-card-coverage-checker-design.md`

## Global Constraints

- **Verified facts only.** Every coverage value comes from the issuer's certificate or official insurance page, with page references. Nothing comes from third-party sites or memory.
- **Apply links:**
  - Use only `CardDetail.bankUrl`, rendered with `TrackedApplyLink`.
  - The label comes from `applyLabel()`.
  - Never hand-build a FinlyWealth link.
  - `<AffiliateDisclosure />` renders above the first Apply link on any page that has one.
- **No exact interest rates** on any coverage page (FinlyWealth §17a).
- **Fixed result wording** (verbatim): `Conditions appear to be met`, `Not covered`, `Check this`, `Being rechecked`. The words "you are covered" never appear.
- **Fixed footer line on every result:** `The insurance certificate decides coverage. Read it or call the number below before you spend money.`
- **Quebec notice** (verbatim): `Quebec residents are covered under a different certificate with different terms. Read it before relying on this page.`
- **Freshness:**
  - Stale after **12 months** from `checkedAt`.
  - `npm run coverage:stale` lists entries older than **10 months**.
- **"Cards that cover this" ordering:**
  - Sort by annual fee ascending, then `headlineLimit` descending (missing last), then name.
  - Show at most **3** on a tool page and all on the situation hub.
  - Never use payout or rebate data.
- **URLs:** lowercase slugs. Cobalt's slug is `amex-cobalt` and its catalogue ID is `Amex-cobalt`.
- **Launch gate:** work stays on branch `feat/coverage-checker`. Nothing merges to `main` until **≥10 cards** are populated and the owner has reviewed them.
- **Commits:** the owner reviews every card JSON file before it is committed. Certificate PDF downloads need the owner's OK in chat, one per download.
- **Next.js reference:** before writing route code, read the relevant guides in `node_modules/next/dist/docs/` (AGENTS.md). In Next 16, `params` is a `Promise` (see `src/app/credit-cards/[id]/page.tsx:48-52`).

## Review Focus

1. **A visitor answers some questions but not all.** They should see no verdict, only "Answer the questions above". Owner: Task 1 (`evaluateAnswers` returns `"incomplete"`).
2. **A visitor changes an earlier answer after seeing a result.** The verdict should recompute; a stale "met" must never persist. Owner: Task 1 (pure re-evaluation test) and Task 5 (manual check).
3. **The page is viewed without JavaScript, or by Googlebot.** The summary, claims steps, conditions, exclusions and source should all be in the HTML. Owner: Task 5 (curl check).
4. **A "not included" page has no alternatives** (no other file includes that situation). The "Cards that cover this" heading should not render at all. Owner: Task 5 (`rankAlternatives` empty plus a render check).
5. **Data mistakes that look valid:**
   - two files with the same slug or `cardId`;
   - `checkedAt` in the future;
   - a `fail`/`check` option without `why`.

   The build should fail naming the file. Owner: Tasks 2 and 3.

---

## File Structure

| File | Responsibility |
| --- | --- |
| `scripts/load-ts.cjs` (create) | Test helper: transpile a `src/` TS module and resolve its `@/` and relative imports recursively |
| `src/lib/coverageModel.ts` (create) | Types, the `SITUATIONS` list, `evaluateAnswers`, `freshness`, `rankAlternatives`, fixed copy constants. No imports. |
| `src/lib/coverageValidate.ts` (create) | `validateCoverageFile`, a pure check of one parsed JSON value |
| `src/lib/coverageFiles.ts` (create) | Reads `content/coverage/*.json`, validates, checks uniqueness, exposes lookups |
| `scripts/coverage-stale.mjs` (create) | Lists entries older than 10 months |
| `scripts/coverage-model.test.cjs`, `scripts/coverage-validate.test.cjs`, `scripts/coverage-files.test.cjs` (create) | Tests |
| `content/coverage/amex-cobalt.json` (create) and others | Data |
| `src/app/coverage/page.tsx` (create) | Index: pick card, pick situation |
| `src/app/coverage/[card]/page.tsx` (create) | Card hub |
| `src/app/coverage/[card]/[situation]/page.tsx` (create) | Tool page |
| `src/app/coverage/situation/[situation]/page.tsx` (create) | Situation hub |
| `src/components/coverage/CoverageQuestions.tsx` (create, `"use client"`) | Question flow and result |
| `src/components/coverage/CoverageAlternatives.tsx` (create) | Disclosure plus ranked cards with Apply links |
| `src/components/coverage/coverage.module.css` (create) | Styles |
| `src/app/credit-cards/[id]/page.tsx` (modify ~244-246, ~318-320, ~772-800) | Insurance section from coverage file when present |
| `src/app/sitemap.ts`, `src/components/Nav.tsx`, `content/blog/credit-cards-with-mobile-device-insurance-canada.md` (modify) | Entry points |

**Route conflict note:** `/coverage/situation/...` and `/coverage/[card]` share a segment. The static segment `situation` wins over `[card]`. `situation` must therefore never be a card slug, and the validator enforces this.

---

### Task 1: Coverage model and test helper

**Files:**
- Create: `scripts/load-ts.cjs`, `src/lib/coverageModel.ts`
- Test: `scripts/coverage-model.test.cjs`

**Interfaces:**
- Produces, in `scripts/load-ts.cjs`: `loadTs(relativePath: string): any`. It transpiles the file as in `scripts/blog-files.test.cjs:loadModule`, resolves `@/x` to `src/x.ts(x)` and relative imports recursively, passes `node:*` and packages through to `require`, and caches by path.
- Produces, in `src/lib/coverageModel.ts`:

```ts
export type SituationSlug = "emergency-medical" | "trip-cancellation" | "trip-interruption" | "flight-delay"
  | "baggage-delay" | "lost-baggage" | "rental-car" | "mobile-device" | "purchase-protection"
  | "extended-warranty" | "hotel-burglary" | "travel-accident";
export const SITUATIONS: ReadonlyArray<{ slug: SituationSlug; name: string }>; // names from spec table, same order
export type OptionResult = "ok" | "check" | "fail";
export interface CoverageOption { label: string; result: OptionResult; why?: string }
export interface CoverageQuestion { id: string; ask: string; options: CoverageOption[] }
export interface LabelValue { label: string; value: string }
export interface IncludedCoverage {
  status: "included"; summary: string; headlineLimit?: number; limits: LabelValue[];
  waitingPeriod?: string; whoIsCovered: string; questions: CoverageQuestion[];
  exclusions: string[]; claims: { phone: LabelValue[]; reportWithin: string; keep: string[] }; refs: string;
}
export interface NotIncludedCoverage { status: "not-included"; refs: string }
export type CoverageEntry = IncludedCoverage | NotIncludedCoverage;
export interface CoverageFile {
  slug: string; cardId: string; checkedAt: string; // YYYY-MM-DD
  certificate: { url: string; title: string; version: string; insurer: string; quebecUrl: string | null };
  coverages: Partial<Record<SituationSlug, CoverageEntry>>;
}
export type Verdict = { result: "met" | "fail" | "check" | "incomplete"; reasons: string[] };
export function evaluateAnswers(questions: CoverageQuestion[], answers: Record<string, number>): Verdict;
export function freshness(checkedAt: string, now: Date): { stale: boolean; ageMonths: number };
export function rankAlternatives<T extends { name: string; annualFee: number; headlineLimit?: number }>(cards: T[], max?: number): T[];
export const COPY: { met: string; fail: string; check: string; stale: string; footer: string; quebec: string; incomplete: string };
```

`COPY` values are the verbatim strings in Global Constraints, plus `incomplete: "Answer the questions above to see the result."`

- [ ] **Step 1: Write the failing tests** in `scripts/coverage-model.test.cjs`, using `loadTs("src/lib/coverageModel.ts")`:
  - `SITUATIONS has 12 entries, unique slugs, first is emergency-medical`.
  - `evaluateAnswers: all ok → met, reasons []`.
  - `evaluateAnswers: one fail and one check → fail, reasons contains only the fail's why`. Fail wins, and only the fail reasons are listed.
  - `evaluateAnswers: check only → check with its why`.
  - `evaluateAnswers: 1 of 2 answered → incomplete` (Review Focus 1).
  - `evaluateAnswers: answer changed from fail to ok → met`. Evaluate twice with different answers objects, so no hidden state (Review Focus 2).
  - `evaluateAnswers: out-of-range option index → incomplete`.
  - `freshness("2025-12-15", new Date("2026-12-15")) → stale true`.
  - `freshness("2025-12-16", new Date("2026-12-15")) → stale false, ageMonths 11`.
  - `rankAlternatives: fee 0 before fee 120; same fee → higher headlineLimit first; missing limit last; same fee and limit → name A→Z; max 3 trims`.
  - `rankAlternatives([]) → []`.
  - `COPY never contains "you are covered" (case-insensitive)`.
- [ ] **Step 2: Run** `node --test scripts/coverage-model.test.cjs`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `scripts/load-ts.cjs` and `src/lib/coverageModel.ts` per the Interfaces above. `ageMonths` counts whole calendar months. Stale means `ageMonths >= 12`.
- [ ] **Step 4: Run** `node --test scripts/coverage-model.test.cjs && npm test`. Expected: all pass, and existing tests are still green.
- [ ] **Step 5: Commit:** `git add scripts/load-ts.cjs scripts/coverage-model.test.cjs src/lib/coverageModel.ts && git commit -m "feat(coverage): model, answer evaluation, ranking"`

### Task 2: Validator

**Files:**
- Create: `src/lib/coverageValidate.ts`
- Test: `scripts/coverage-validate.test.cjs`

**Interfaces:**
- Consumes: `SITUATIONS`, `CoverageFile` from Task 1.
- Produces: `validateCoverageFile(raw: unknown, fileName: string, today: Date): string[]`. It returns error messages, each prefixed `${fileName}: `. An empty array means valid.

- [ ] **Step 1: Write the failing tests.** Start from a valid fixture built in the test (an included `baggage-delay` plus a not-included `rental-car`) and assert `[]`. Then each mutation below must produce exactly one error containing the quoted fragment:
  - `slug` uppercase → `"slug must be lowercase"`.
  - `slug` equals `situation` → `"slug is reserved"`.
  - `slug` doesn't match file name (minus `.json`) → `"slug must match file name"`.
  - `checkedAt` `"2026-13-01"` → `"checkedAt"`; tomorrow's date → `"checkedAt is in the future"` (Review Focus 5).
  - `certificate.url` http → `"https"`; `quebecUrl` http → `"https"`.
  - Unknown situation key `"pet-insurance"` → `"unknown situation"`.
  - Included entry with `questions: []` → `"at least one question"`.
  - Included entry missing `claims.reportWithin` → `"claims.reportWithin"`.
  - `fail` option without `why` → `"why"`; the same for `check` (Review Focus 5).
  - Missing `refs` → `"refs"`.
  - Duplicate question `id` in one entry → `"duplicate question id"`.
  - Status `"maybe"` → `"status"`.
  - `coverages` empty → `"no coverages"`.
- [ ] **Step 2: Run** `node --test scripts/coverage-validate.test.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement** `validateCoverageFile`. Collect every error and don't stop at the first. Do not check catalogue membership here; Task 3 does that.
- [ ] **Step 4: Run** `node --test scripts/coverage-validate.test.cjs`. Expected: PASS.
- [ ] **Step 5: Commit:** `feat(coverage): JSON file validator`.

### Task 3: File loader, cross-file checks, stale script

**Files:**
- Create: `src/lib/coverageFiles.ts`, `scripts/coverage-stale.mjs`
- Modify: `package.json` (add `"coverage:stale": "node scripts/coverage-stale.mjs"`)
- Test: `scripts/coverage-files.test.cjs`

**Interfaces:**
- Consumes: `validateCoverageFile` (Task 2), types (Task 1).
- Produces:

```ts
export function loadCoverageDir(dir: string, today?: Date): CoverageFile[]; // throws Error listing ALL problems
export function getAllCoverage(): CoverageFile[];                 // content/coverage, memoised
export function getCoverageBySlug(slug: string): CoverageFile | null; // lowercases input
export function getCoverageByCardId(cardId: string): CoverageFile | null; // catalogue id, exact
export function assertCardIdsExist(files: CoverageFile[], activeIds: string[]): void; // throws naming each unknown cardId
```

- [ ] **Step 1: Write the failing tests.** Use temp dirs, as in `scripts/blog-files.test.cjs:tempDir`:
  - The valid dir loads 2 files.
  - A dir with one invalid file throws, and the message names that file.
  - Two files with the same `cardId` throw `"duplicate cardId"` (Review Focus 5).
  - Malformed JSON throws naming the file.
  - Non-`.json` files are ignored.
  - A missing dir returns `[]`.
  - `assertCardIdsExist` throws `"unknown cardId: x"` for an ID not in the list.
- [ ] **Step 2: Run** `node --test scripts/coverage-files.test.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement.** Mirror `src/lib/blogFiles.ts` for path resolution (`process.cwd()` + `content/coverage`). `scripts/coverage-stale.mjs` prints `slug  checkedAt  N months` for files at 10 months or more, exits 0, and prints `No coverage files due for recheck.` when there are none.
- [ ] **Step 4: Run** `npm test && npm run coverage:stale`. Expected: tests pass. The stale script prints the "none" line because the directory is still empty.
- [ ] **Step 5: Commit:** `feat(coverage): file loader and stale report`.

### Task 4: Cobalt data file (owner in the loop)

**Files:**
- Create: `content/coverage/amex-cobalt.json` (`slug: "amex-cobalt"`, `cardId: "Amex-cobalt"`)

- [ ] **Step 1:** Find the current Cobalt insurance certificate on americanexpress.com/ca. Ask the owner in chat to approve downloading it, stating the file name, URL and size. Also look for a Quebec certificate and record its URL in `quebecUrl`, or `null` if there isn't one.
- [ ] **Step 2:** Read the certificate. For each of the 12 situations, write an `included` entry with its questions, limits, exclusions, claims and page refs, or a `not-included` entry with `refs: "Not listed in certificate <version>"`.
  - Questions turn only the certificate's eligibility conditions into yes/no choices, such as "paid in full on the card" or "points".
  - Set `headlineLimit` (CAD) only where there's a single per-claim or per-trip maximum.
- [ ] **Step 3:** Run `node -e "require('./scripts/load-ts.cjs')"`. Then run a one-off `loadCoverageDir('content/coverage')`. Expected: no throw.
- [ ] **Step 4:** Send the owner the file for spot-checking, with 3–5 facts and their certificate page numbers. **Wait for their OK.**
- [ ] **Step 5: Commit:** `data(coverage): Amex Cobalt from certificate <version>`.

### Task 5: Tool page and question flow

**Files:**
- Create: `src/app/coverage/[card]/[situation]/page.tsx`, `src/components/coverage/CoverageQuestions.tsx`, `src/components/coverage/CoverageAlternatives.tsx`, `src/components/coverage/coverage.module.css`

**Interfaces:**
- Consumes:
  - `getAllCoverage`, `getCoverageBySlug`, `assertCardIdsExist` (Task 3);
  - `evaluateAnswers`, `freshness`, `rankAlternatives`, `SITUATIONS`, `COPY` (Task 1);
  - `getCard`, `getAllCardIds` from `@/lib/cardDetail`;
  - `TrackedApplyLink`, `AffiliateDisclosure`, `BreadcrumbSchema`, `Nav`, `SiteFooter`.
- Produces:
  - `<CoverageQuestions questions={CoverageQuestion[]} />` (client). It holds `answers` state, renders one question at a time with a "Back" control, and shows a verdict using `COPY` and the `reasons`.
  - `<CoverageAlternatives situation={SituationSlug} excludeSlug={string} max={number | undefined} />` (server, async). It renders `null` when the ranked list is empty (Review Focus 4).

- [ ] **Step 1:** Read the Next 16 docs on dynamic routes, `generateStaticParams` and `generateMetadata` in `node_modules/next/dist/docs/`.
- [ ] **Step 2: Write the page.**
  - `generateStaticParams`: call `assertCardIdsExist(getAllCoverage(), await getAllCardIds())`, then return one `{card, situation}` per coverage entry.
  - Set `dynamicParams = false` and `revalidate = 300`.
  - An unknown pair returns `notFound()`.
  - An uppercase slug: `permanentRedirect` to the lowercase one.
  - Render in the spec's order, steps 1–8:
    1. H1: `${card.name} ${situationName.toLowerCase()} coverage: what's covered and what to do`.
    2. One-line verdict.
    3. Quebec notice when `quebecUrl` is set, placed above the questions.
    4. `CoverageQuestions`, which is hidden and replaced by the `COPY.stale` panel when `freshness().stale`.
    5. Claims block.
    6. Conditions and exclusions.
    7. Source line with the certificate link, version, refs and "Checked on <date>".
    8. `CoverageAlternatives max={3}`.
    9. Links to the card hub, the card's other situations and the situation hub.
  - For a `not-included` entry: an H1 in the form `Does the ${card.name} include ${situationName.toLowerCase()}?`, the answer "No", the refs, then the alternatives.
  - `generateMetadata`: title, description, canonical `https://www.clearfin.ca/coverage/<slug>/<situation>`.
- [ ] **Step 3:** Run `npm run dev`. Then run `curl -s localhost:3000/coverage/amex-cobalt/baggage-delay | grep -c "<claims phone value from JSON>"`. Expected: ≥1. Repeat for the summary, one exclusion and the certificate URL (Review Focus 3).
- [ ] **Step 4:** In Chrome, check the following, and screenshot desktop and phone width (via CDP, as the browser won't resize):
  - Answer all questions and see the verdict.
  - Change the first answer to a `fail` option and see the verdict change to `Not covered` (Review Focus 2).
  - Partially answered shows `COPY.incomplete`.
  - A situation where no other file includes it (only Cobalt exists now) shows no "Cards that cover this" heading (Review Focus 4).
- [ ] **Step 5:** Run `npm run lint && npm test && npm run build`. Expected: all pass. The build log lists `/coverage/amex-cobalt/...` routes.
- [ ] **Step 6: Commit:** `feat(coverage): card × situation tool page`.

### Task 6: Hubs and index

**Files:**
- Create: `src/app/coverage/page.tsx`, `src/app/coverage/[card]/page.tsx`, `src/app/coverage/situation/[situation]/page.tsx`

**Interfaces:**
- Consumes Task 3 lookups, Task 1 `SITUATIONS`/`rankAlternatives`, and Task 5 `CoverageAlternatives` (the situation hub uses it with `max` undefined and an empty `excludeSlug`).

- [ ] **Step 1: Card hub.** List every situation in the file, marked Included (with its summary) or Not included, each linking to the tool page. Use `dynamicParams = false`.
- [ ] **Step 2: Situation hub.**
  - H1: `Credit cards with ${situationName.toLowerCase()} coverage in Canada`.
  - A ranked table of cards whose entry is `included`: name, annual fee, summary, link to the tool page, Apply button.
  - `AffiliateDisclosure` above it.
  - Generate a hub only for situations where at least one file has `included`.
- [ ] **Step 3: Index.** A card list (alphabetical) linking to the card hubs, and a situation list linking to the situation hubs.
- [ ] **Step 4:** All three pages need metadata, canonicals and `BreadcrumbSchema`. Run `npm run build`. Expected: pass. Then `curl` each page on dev: 200. `/coverage/situation/rental-car` returns 404 if no file includes it.
- [ ] **Step 5: Commit:** `feat(coverage): index, card hub, situation hub`.

### Task 7: Card-page integration and entry points

**Files:**
- Modify: `src/app/credit-cards/[id]/page.tsx` (~244-246, ~318-320, ~772-800), `src/app/sitemap.ts`, `src/components/Nav.tsx`, `content/blog/credit-cards-with-mobile-device-insurance-canada.md`

**Interfaces:**
- Consumes: `getCoverageByCardId`, `SITUATIONS`, `freshness`.

- [ ] **Step 1: Card page** (spec decision a). If `getCoverageByCardId(card.id)` returns a file:
  - Build the insurance list from its `included` entries as `{ title: situationName, description: summary }`. Do not use `card.insurance`, `getCoverageShowcase` or `autoCoverageShowcase`.
  - Set the hero stat to `${n} coverages`.
  - Add a `Check your coverage →` link to `/coverage/<slug>` in the section head.

  Cards without a file are unchanged.
- [ ] **Step 2: Sitemap.** Add `/coverage`, each card hub, each tool page and each situation hub, with `changeFrequency: "monthly"` and `lastModified: checkedAt`.
- [ ] **Step 3: Nav.** Add `{ title: "Coverage checker", href: "/coverage" }` to the Credit Cards dropdown list (the same array as line ~24), so it appears on desktop and mobile.
- [ ] **Step 4: Blog link.** In the mobile-device post, add one sentence linking `/coverage/situation/mobile-device`.
- [ ] **Step 5:** Run `npm run build`. Then check on dev:
  - `/credit-cards/Amex-cobalt` shows the coverage-file entries and the link.
  - `/credit-cards/amex-gold` (no file yet) looks as it does on production.
  - `/sitemap.xml` contains `/coverage/amex-cobalt/baggage-delay`.

  Screenshot both card pages.
- [ ] **Step 6: Commit:** `feat(coverage): card pages read coverage files; nav, sitemap, blog link`.

### Task 8: Owner review checkpoint (Cobalt end to end, checker + trip planner)

**Order (added 2026-12-15):** run Tasks 12–14 before this task so the owner reviews both tools and all Cobalt facts at once.

- [ ] **Step 1:** Run dev from the branch. Send the owner the links (index, Cobalt hub, 3 tool pages including one not-included, the mobile-device hub, the Cobalt card page) and phone and desktop screenshots.
- [ ] **Step 2:** Apply the owner's changes, then re-run `npm test && npm run build`.
- [ ] **Step 3:** Commit `fix(coverage): owner review changes`. **Do not merge.**

### Task 9: Cards 2–10 (batches of 3)

Order:
1. amex-gold, amex-platinum, scotia-passport
2. td-aeroplan, cibc-aeroplan-infinite, rbc-avion
3. bmo-eclipse, scotia-gold, td-first-class

Each card follows **Task 4, Steps 1–4 exactly**: one download approval per certificate, and owner spot-checks before commit.

- [ ] For each batch:
  1. Write the 3 files.
  2. Run `npm test && npm run build`.
  3. Owner spot-checks.
  4. Commit `data(coverage): <cards>`.
- [ ] After batch 3, check that the situation hubs now list several cards, that "Cards that cover this" is populated on Cobalt's not-included pages, and that the ranking order matches fee, then limit. Send the owner screenshots.

### Task 10: Launch

- [ ] **Step 1:** Confirm that `ls content/coverage/*.json | wc -l` is ≥10 and that the owner approved every file. Ask the owner for the go-ahead to merge.
- [ ] **Step 2:** `git fetch && git rebase origin/main` (another contributor pushes to `main`). Then run `npm test && npm run build`.
- [ ] **Step 3:** Push to `main`. Wait for Vercel, then confirm the following on `https://www.clearfin.ca`:
  - `/coverage` returns 200;
  - 3 tool pages return 200, and their HTML contains the claims phone number;
  - `/sitemap.xml` includes the coverage URLs;
  - the Nav link is present.
- [ ] **Step 4:** Tell the owner to submit the sitemap in Search Console (it's their account). Record the launch in memory.

### Task 11: Remaining 10 launch-list cards (post-launch)

amex-aeroplan, amex-aeroplan-card (first confirm it exists in the live `card_catalog`, else skip it and tell the owner), cibc-aventura-gold, rbc-westjet-world-elite, bmo-ascend-world-elite, nbc-world-elite, wealthsimple, rogers-world-elite, mbna-rewards-world-elite, desjardins-odyssey-world.

- [ ] Same per-batch loop as Task 9. After launch each batch ships with its own push, once the owner approves.


---

## Trip planner (added 2026-12-15, spec section "Trip planner")

Global Constraints apply. In addition:
- One card per trip.
- Results headline wording: `Your card's certificate covers {d} of {n} days`. Never "you are covered".
- Recommendations are merit-ordered: annual fee, then `medical.maxPerPerson`, then name. Max 3.
- `trip-planner` is a reserved slug.

**Review Focus additions:**
6. **A trip longer than the medical band.** Cobalt, 21 days, age 40 → 15 of 21 days covered, marked "partly". If the card's `longerTrips` is `not-covered` → 0 days. Owner: Task 12.
7. **Oldest traveller older than the last band.** Cobalt at 65 → 0 days, "not covered". It must never fall back to the last band. Owner: Task 12.
8. **Trip cost 0 or blank.** Cancellation and interruption show "Enter the trip cost", and recommendations ignore cancellation. Owner: Task 12.

### Task 12: Trip model, calculation and validation

> **Amended 2026-12-15 (owner):** `PaidWith` = `card | own-points | own-points-only | other-points | partly | other | not-booked`. `PaymentRule` is replaced by `PaymentTerms {card: none|full|partial|{minShare}; ownPoints, otherPoints: covered|taxes-on-card|not-covered|unclear}` on medical, cancellation, interruption and `trip.otherTravel[flight-delay|baggage-delay|lost-baggage|hotel-burglary|rental-car|travel-accident]`. The new `checkPayment(terms, paidWith) → met|not-met|check` is exported. PartStatus gains `check` and `needs-days`. `TripResult.otherTravel = {slug, payment}[]`. Medical gains `conditions: string[]` and `topUpPhone?`. The interfaces block below is superseded where it conflicts.

**Files:**
- Modify: `src/lib/coverageModel.ts`, `src/lib/coverageValidate.ts`
- Test: `scripts/coverage-model.test.cjs`, `scripts/coverage-validate.test.cjs`

**Interfaces:**
- Produces, in `coverageModel.ts`:

```ts
export type PaymentRule = "none" | "full" | { minShare: number };
export interface MedicalTrip { maxPerPerson: number; daysByAge: { maxAge: number; days: number }[];
  longerTrips: "first-days-only" | "not-covered"; payment: PaymentRule; pointsCount?: boolean; refs: string }
export interface TripLimit { perPerson: number; perTrip: number; payment: PaymentRule; pointsCount: boolean; refs: string }
export interface TripBlock { medical: MedicalTrip | null; cancellation: TripLimit | null; interruption: TripLimit | null; familyOnly: boolean; refs: string }
// CoverageFile gains: trip?: TripBlock
export type PaidWith = "card" | "points" | "partly" | "other" | "not-booked";
export interface TripInput { paidWith: PaidWith; cost: number; travellers: number; allFamily: boolean; days: number; oldestAge: number }
export type PartStatus = "covered" | "partly" | "not-covered" | "not-included" | "payment-not-met" | "needs-cost";
export interface TripResult {
  medical: { status: PartStatus; daysCovered: number; maxPerPerson: number | null };
  cancellation: { status: PartStatus; amountCovered: number; shortBy: number };
  interruption: { status: PartStatus; amountCovered: number; shortBy: number };
  familyNote: boolean; coversWholeTrip: boolean; coversAllMedicalDays: boolean;
}
export function planTrip(trip: TripBlock, input: TripInput): TripResult;
```

- **Payment rule:**
  - `none` → always met.
  - `full` → met if `paidWith === "card"`, or `"points"` when `pointsCount`.
  - `{minShare}` → treat "partly" as "check": status `payment-not-met`, with the share named in the copy layer, since v1 doesn't ask for percentages.
  - `not-booked` → evaluated as if it will be paid on the card. The result copy says "if you pay with the card".
- `coversWholeTrip` = medical `covered` AND (cost ≤ 0 OR cancellation `covered`).
- **Validator additions:** if a `trip` block is present, check it is the shape above:
  - `daysByAge` has strictly ascending `maxAge` and days ≥ 0;
  - limits > 0;
  - each non-null part has `refs` and a valid `payment`.
- **Validator:** `trip-planner` is a reserved slug.

- [ ] **Step 1: Write failing tests.** Use Cobalt-like numbers: medical 15 days to age 64, $5M, payment none, cancellation and interruption null.
  - 10 days, age 40, paid other → medical `covered`, 10 days (payment none).
  - 21 days, age 40 → `partly`, 15 days.
  - Same with `longerTrips: "not-covered"` → `not-covered`, 0 days (Review Focus 6).
  - Age 65 → `not-covered`, 0 days (Review Focus 7).
  - Cancellation null → `not-included`.
  - **Limit cases** (perPerson 1500, perTrip 5000, payment full, pointsCount true):
    - cost 3000, 2 travellers, paid card → `covered`, 3000.
    - cost 8000, 4 travellers → `partly`, 5000, shortBy 3000.
    - paid points → covered.
    - paid other → `payment-not-met`.
    - cost 0 → `needs-cost` (Review Focus 8).
  - `allFamily=false` and `familyOnly` → `familyNote` true.
  - `coversWholeTrip` true only when medical is covered and cancellation is covered (or cost 0).
  - Validator rejects descending bands, negative days, a missing `refs` and slug `trip-planner`.
- [ ] **Step 2:** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit `feat(coverage): trip planner model and validation`.

### Task 13: Cobalt `trip` block (owner in the loop)

- [ ] Add `trip` to `content/coverage/amex-cobalt.json` from the certificate already read:
  - `medical`: $5,000,000, `[{maxAge:64, days:15}]`, `first-days-only` (coverage ends after 15 days, and the first 15 are covered; p. 6), payment `none`, refs.
  - `cancellation: null`, `interruption: null` (not in the table of contents, p. 1).
  - `familyOnly: true` (p. 5).
- [ ] Check the file loads without errors. It is included in the Task 8 spot-check list and is not committed until the owner says OK.

### Task 14: Trip planner page and card-hub embed

**Files:**
- Create: `src/app/coverage/trip-planner/page.tsx`, `src/components/coverage/TripPlanner.tsx` (`"use client"`)
- Modify: `src/app/coverage/[card]/page.tsx`, `src/app/coverage/page.tsx`, `src/app/coverage/[card]/[situation]/page.tsx` (link on travel situations), `src/app/sitemap.ts`, `coverage.module.css`

**Interfaces:**
- `PlannerCard = { slug; name; issuer; img; bankUrl; cardId; annualFee; stale: boolean; trip: TripBlock; otherTravel: { slug: SituationSlug; name: string; included: boolean }[] }`.
- `getPlannerCards(): Promise<PlannerCard[]>` lives in `src/lib/coverageFiles.ts`'s server-only sibling `src/lib/coveragePlanner.ts`. It includes only files with a `trip` block.
- `<TripPlanner cards={PlannerCard[]} initialSlug?: string compact?: boolean />`.
  - Recommendations come from `rankAlternatives` over cards where `planTrip(...).coversWholeTrip`, falling back to `coversAllMedicalDays`, excluding the selected and stale cards. `headlineLimit` = `medical.maxPerPerson`.
  - `AffiliateDisclosure` (compact) renders above them, and Apply goes via `TrackedApplyLink`.

- [ ] **Step 1:** Write the page.
  - Server-rendered intro, plus "How it works" and "What the planner checks".
  - `<TripPlanner cards />`.
  - Metadata: title "Credit card travel insurance checker: will my card cover my trip? | ClearFin", canonical `/coverage/trip-planner`.
  - `BreadcrumbSchema` via `SeoLayout`.
- [ ] **Step 2:** Card hub gets `<TripPlanner compact initialSlug={file.slug} />` when the file has a `trip` block. `/coverage` and the travel tool pages (emergency-medical, trip-cancellation, trip-interruption, flight-delay, baggage-delay, lost-baggage) link to the planner. The sitemap adds `/coverage/trip-planner`.
- [ ] **Step 3:** Run dev and check in Chrome, with screenshots at desktop and phone width (CDP):
  - **Cobalt, 21 days, age 40:** "15 of 21 days", cancellation not included, other coverages listed.
  - **Age 66:** 0 days.
  - **Cost blank:** "Enter the trip cost".
  - **Changing an input** updates the result immediately.
  - **With only Cobalt,** the recommendations block doesn't render.
- [ ] **Step 4:** Run `npm run lint && npm test && npm run build`. Expected: pass, and `/coverage/trip-planner` is listed.
- [ ] **Step 5:** Commit `feat(coverage): trip planner page and card-hub embed`.
