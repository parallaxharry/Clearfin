# Card Coverage Checker — Design

**Date:** 2026-12-15
**Status:** Approved 2026-12-15 (launch = A, card pages = a). Trip planner added 2026-12-15, awaiting approval.

## Intent

Someone searches something like *"bag delay booked flight with Cobalt what to do"*
or *"does my Scotia Passport have rental car insurance"*. ClearFin should be the
result they land on. On that page they answer two or three quick questions about
their situation, then get:

1. whether their card's insurance is likely to apply,
2. the conditions that decide it, and
3. what to do next: who to call, the deadline to report, and the receipts to keep.

Where the card doesn't cover the situation, the page shows cards that do, with
Apply links.

**Why (the owner's words, paraphrased):** the goals are search traffic and
applications. The owner believes about 90% of visitors don't read blog posts, so
this has to be a tool someone uses, not an article they read.

**Evidence of demand:** Search Console (8 Sep – 7 Dec 2026) shows about 700
impressions for "best credit card with travel insurance (canada)" queries. ClearFin
ranks around position 48 for them with 0 clicks. Nothing on the site answers these
queries today.

## Goals

- One page per **card × situation**, each able to rank on its own, such as
  `/coverage/amex-cobalt/baggage-delay`.
- A short question flow on each page that turns the certificate's conditions into
  an answer: *likely covered*, *not covered*, or *check this*.
- Claims next steps on every covered situation (decided: option **B**).
- A "cards that cover this" block wherever the answer is *not covered* or the card
  lacks the coverage entirely.
- Every fact traceable to the issuer's insurance certificate, with the date it
  was checked.

## Non-goals

- Filing claims, or storing anything a visitor enters. Answers stay in the browser
  and are not sent anywhere.
- Insurance advice or a guarantee of coverage.
- A chatbot answer. The existing assistant is not used for coverage questions.
- All 121 cards at launch (see *Launch scope*).
- Comparing cards' insurance against standalone travel insurance products.

## Anti-goals (failure even if it technically works)

- **Telling someone they're covered when they aren't.** The tool must never say
  "you are covered". It says the certificate's stated conditions appear to be met,
  and it always links the certificate as the document that decides.
- **Stale facts.** A coverage entry past its recheck date must not show a
  confident answer (see *Freshness*).
- **Thin "doorway" pages.** Hundreds of near-identical generated pages risk
  Google's scaled-content policy. A card × situation page exists only when the
  data file has a real entry for it (see *Which pages exist*).
- **Payout-ordered recommendations.** The "cards that cover this" list must be
  merit-ordered. ClearFin's disclosures state that comparisons are not ordered by
  payout, so ordering by commission would make those statements false.

## Constraints (from the existing project)

- **Verified facts only.** Every value comes from the issuer's current insurance
  certificate or official insurance page, never from third-party sites or memory.
  This is the standing rule for all ClearFin content.
- **FinlyWealth rules:**
  - Apply links come only from the card's existing `bankUrl` (FinlyWealth export
    links), rendered with `TrackedApplyLink`, `applyLabel()` and `applyRel()`.
  - Never hand-build a FinlyWealth link.
  - `AffiliateDisclosure` renders above the first Apply link on the page.
  - No exact interest rates on any page (§17a).
- **Next.js 16 with Turbopack.** Read `node_modules/next/dist/docs/` before writing
  route code (AGENTS.md). Follow the existing static pattern:
  `generateStaticParams` with `revalidate`, as in `src/app/credit-cards/[id]/page.tsx`.
- **No SQL for the owner to run.** Data lives in the repo, the same way the blog
  pipeline does (`docs/superpowers/specs/2026-10-05-blog-content-pipeline-design.md`).
- Card IDs must match `card_catalog` / `src/lib/cards.ts`. Cobalt is messy: `cards.ts`
  and the seed SQL use `cobalt`, the live catalogue uses `Amex-cobalt`, and that is
  already special-cased in `sitemap.ts`, `SeoCardActions.tsx`, `BlogPostArticle.tsx`
  and the card page. Coverage files and URLs use a lowercase slug (`amex-cobalt`)
  mapped to the catalogue ID. Confirm `amex-aeroplan-card` exists in the live table.

## Approaches considered

| | Approach | Trade-off | Decision |
| --- | --- | --- | --- |
| 1 | **One JSON file per card in the repo**, with pages and questions generated from it | Same workflow as the blog: a push updates the site. Git history gives a dated record of every change to a coverage fact. The same fields for every card make cross-card suggestions automatic. Each change needs a deploy (about 2 min). | **Chosen by the owner** |
| 2 | Same data in a new Supabase table | Editable without a deploy, but every update becomes hand-run SQL, there's no change history, and the catalogue has already drifted from issuer pages | Rejected |
| 3 | Hand-written markdown page per card × situation | Fastest start, but about 8 situations × 30 cards = 240 files with no enforced consistency, and suggestions picked by hand | Rejected |
| — | Let the chatbot answer | Chat answers don't rank in search, and the bot has given wrong fee answers before | Ruled out |

## Design

### Situations (fixed list)

| Slug | Plain name on page |
| --- | --- |
| `emergency-medical` | Emergency medical while travelling |
| `trip-cancellation` | Trip cancellation |
| `trip-interruption` | Trip interruption |
| `flight-delay` | Flight delay |
| `baggage-delay` | Delayed baggage |
| `lost-baggage` | Lost or stolen baggage |
| `rental-car` | Rental car damage and theft |
| `mobile-device` | Phone and mobile device |
| `purchase-protection` | Purchase protection |
| `extended-warranty` | Extended warranty |
| `hotel-burglary` | Hotel or motel burglary |
| `travel-accident` | Travel accident |

The list lives in one TypeScript module. Adding a situation is a code change, not
a data change.

### Data: `content/coverage/<card-id>.json`

One file per card. The shape below is illustrative; the builder finalises the
TypeScript types and validator.

```jsonc
{
  "cardId": "amex-cobalt",
  "certificate": {
    "url": "https://…/cobalt-insurance-certificate.pdf",
    "title": "Certificate of Insurance — American Express Cobalt Card",
    "version": "Rev. 03/2026",
    "insurer": "…",
    "quebecUrl": null
  },
  "checkedAt": "2026-12-16",
  "coverages": {
    "baggage-delay": {
      "status": "included",            // included | not-included
      "summary": "Up to $500 for essential clothing and toiletries",
      "limits": [{ "label": "Per trip", "value": "$500" }],
      "waitingPeriod": "6 hours",
      "whoIsCovered": "Cardmember, spouse and dependent children",
      "questions": [
        {
          "id": "paid-on-card",
          "ask": "Did you charge the full fare to your Cobalt?",
          "options": [
            { "label": "Yes, all of it", "result": "ok" },
            { "label": "Part of it", "result": "check", "why": "Certificate requires the full cost charged to the card or paid with its points (s. 2.1)." },
            { "label": "No", "result": "fail", "why": "Coverage applies only when the fare was charged to the card (s. 2.1)." }
          ]
        }
      ],
      "exclusions": ["Bags shipped as cargo", "…"],
      "claims": {
        "phone": [{ "label": "Canada/US", "value": "1-…" }, { "label": "Elsewhere (collect)", "value": "…" }],
        "reportWithin": "Notify within 30 days; submit proof within 90 days",
        "keep": ["Airline delay confirmation (PIR)", "Receipts for items bought", "Boarding pass"]
      },
      "refs": "Certificate pp. 14–16"
    },
    "rental-car": { "status": "not-included", "refs": "Not listed in certificate" }
  }
}
```

**Rules the validator enforces at build time (the build fails otherwise):**
- `cardId` exists in the catalogue and is active.
- Every situation key is in the fixed list.
- An `included` entry has a summary, at least one question, a `claims` block, and `refs`.
- Every `fail` and `check` option has a `why` that cites the certificate.
- `checkedAt` is a valid date and `certificate.url` is https.

### Answer logic

The page combines the visitor's answers:

- Any `fail` → **Not covered** (the `why` of each failing answer is shown).
- Otherwise any `check` → **Check this** (each `why` is shown, with the certificate link).
- All `ok` → **Conditions appear to be met**.

There's no weighting and no scoring. Wording is fixed in one place and is never
"you are covered". Every result ends with: *"The insurance certificate decides
coverage. Read it or call the number below before you spend money."*

### Pages and URLs

- **`/coverage`**: index. Pick your card, then pick your situation.
- **`/coverage/<card-id>`**: card hub. Every situation for that card, each marked
  included or not, with a link into each one.
- **`/coverage/<card-id>/<situation>`**: the tool page, described below.
- **`/coverage/situation/<situation>`**: situation hub. Every launch card that
  includes it, ordered by merit (below). This targets "best credit card with
  travel insurance" style searches.

**Tool page layout, top to bottom:**
1. H1 in search phrasing, for example *"Amex Cobalt delayed baggage coverage: what's covered and what to do"*.
2. One-line verdict for the card. *Included: up to $500 after a 6-hour delay* or *Not included*.
3. Question flow, as one question at a time with buttons, then the result.
4. **What to do now:** claims number, deadline, documents.
5. Conditions and exclusions, written out in full.
6. Source: certificate link, version, page references, *checked on* date.
7. Cards that cover this, with `AffiliateDisclosure` above the first Apply link.
8. Links to the card hub, other situations for this card, and the situation hub.

**SEO requirement:** everything in steps 2, 4, 5 and 6 is in the server-rendered
HTML, visible without JavaScript. The questions only change which result shows.
Search engines must see the full answer content.

Each page also gets:
- metadata (title, description, canonical on www.clearfin.ca);
- `BreadcrumbSchema`;
- an entry in `sitemap.ts`.

### Which pages exist

- `/coverage/<card>/<situation>` is generated **only** when the card's file has an
  entry for that situation, either `included` or `not-included`.
- `not-included` pages are generated because *"Does Cobalt have rental car
  insurance?"* is a real search. Their content is the "no" answer plus cards
  that cover it.
- Situations with no entry produce no page.

### Quebec certificates (my call)

Some issuers (Amex among them) publish a separate Quebec certificate, sometimes
with a different insurer and different limits. In v1:
- `certificate.quebecUrl` (optional) holds the Quebec certificate link. When it is
  set, a notice sits **above the question flow**: *"Quebec residents are covered
  under a different certificate with different terms. Read it before relying on
  this page."*, linking it.
- The JSON shape reserves an optional `quebec` override object per situation, so
  full Quebec answers can be added later without redoing every file. It is not
  populated or rendered in v1.

### Freshness

- `checkedAt` older than **12 months**: the page still renders, but the verdict
  becomes **"Being rechecked"**. The question flow and the confident result are
  hidden, and the certificate link and claims number stay visible.
- A script (`npm run coverage:stale`) lists entries older than 10 months, so they
  can be rechecked before they expire.

### "Cards that cover this" ordering (merit only)

These are the launch cards whose entry for the same situation is `included`,
sorted by:
1. lowest annual fee,
2. then the highest headline limit where limits are comparable,
3. then name.

Show at most 3 on a tool page, and all of them on the situation hub. Never sort
by FinlyWealth payout or rebate.

### Card pages read from the coverage data (owner decided: a)

For any card that has a coverage file, the insurance section on `/credit-cards/<id>`
is rendered **from that file** (the `included` situations, with summary and limits).
`cardReviewData.ts` insurance, `card_catalog.insurance` and the coverage showcase in
`src/lib/benefitShowcase.ts` (`getCoverageShowcase` / `autoCoverageShowcase`) are
**not used** for those cards. Cards without a coverage file keep today's behaviour.
One source per card, so the card page and the checker can't disagree.

### Entry points from the existing site

- Card detail page (`/credit-cards/<id>`): a "Check your coverage" link in the
  insurance section, for launch cards.
- The mobile-device insurance blog post links to `/coverage/situation/mobile-device`.
- A Nav entry under the Credit Cards dropdown: "Coverage checker".

### Analytics

Apply clicks go through the existing `TrackedApplyLink`. Question answers are not
tracked or stored.

## Trip planner (second tool, added 2026-12-15)

**Intent.** The owner looked at TD's Credit Card Travel Insurance Verification Tool and wants a "before you travel" tool next to the "something happened" checker. The planner asks about a trip, then shows how much of that trip the visitor's card covers, in days and dollars. Where the card falls short, it shows cards that cover the whole trip. The owner decided both tools run side by side and read the same card files.

**How it differs from TD's tool.** It covers every issuer, not one bank. The shortfall leads to merit-ordered cards with Apply links, not to an insurance upsell. The design and wording are ClearFin's own, and nothing of TD's is copied.

**Decided by the owner:** both tools; **one card per trip** in v1, with two-card support possibly later.

**Approach (one sensible way):** add structured numbers to each card file and compute results in a pure, tested function. Rejected alternatives:
- Deriving the numbers from the checker's questions: lossy and guess-prone.
- Separate trip files: the same fact would sit in two places and drift.
- Server-side computation per visit: slower, and no more accurate.

### Inputs (in this order, one screen, all optional except card)

1. **Card:** a searchable list of cards that have a coverage file.
2. **How you paid** (owner-decided 2026-12-15, after the Cobalt certificate showed points rules differ by coverage):
   all on the card / this card's own points with taxes on the card / this card's own points only / points from another program (including points moved to an airline or hotel program) / partly on the card / not on this card / not booked yet.
3. **Trip cost:** prepaid, non-refundable, including taxes.
4. **Number of travellers.**
5. **Are they all you, your spouse or your dependent children?** Yes / no.
6. **Trip length** in days, counting the departure day.
7. **Age of the oldest traveller** on the departure day. This is an exact age, not a 65+ yes/no, because some cards change coverage at other ages.

### Data: a `trip` block in each card file

Every number carries a `refs` string. The shape below is illustrative, using Cobalt's real values:

```jsonc
"trip": {
  "medical": {
    "maxPerPerson": 5000000,
    "daysByAge": [{ "maxAge": 64, "days": 15 }],   // older than the last band → 0 days
    "longerTrips": "first-days-only",               // or "not-covered" (whole trip void)
    "payment": "none",                               // none | full | { "minShare": 0.75 }
    "refs": "pp. 5–7"
  },
  "cancellation": null,                              // null = not included
  "interruption": null,
  // when included: { "perPerson": 1500, "perTrip": 5000, "payment": "full", "pointsCount": true, "refs": "…" }
  "familyOnly": true,   // only cardmember, spouse, dependent children are covered
  "refs": "…"
}
```

- `pointsCount` says whether paying with the card's own rewards points meets the payment rule. Points from other programs never count unless the certificate says they do.
- The validator checks the following, and an invalid file fails the build:
  - age bands are ascending;
  - day counts are 0 or more;
  - every limit is positive;
  - every included part has `refs`;
  - a `payment` rule is present.

### Payment terms (amended 2026-12-15)

Every trip part, and every other travel coverage in `trip.otherTravel`, carries `payment: { card, ownPoints, otherPoints }`:
- `card`: `none` | `full` | `partial` | `{minShare}`
- `ownPoints` and `otherPoints`: `covered` | `taxes-on-card` | `not-covered` | `unclear`

`checkPayment(terms, paidWith)` returns `met`, `not-met` or `check`:
- **Anything `unclear`** → `check`, with the insurer's number.
- **`trip.transferUnclear`:** adds the note "Moved this card's points to that program? The certificate doesn't settle it: call to check".
- **Medical:** also carries `conditions` (short notes) and an optional `topUpPhone`.

The schema in this section supersedes the illustrative `payment` field shown above.

### Calculation (pure function, tested)

`planTrip(trip, input)` returns, for each of medical, cancellation and interruption:
- `status`: covered / partly / not covered / not included / payment not met;
- **Medical:** `daysCovered` = the band's days for the oldest traveller's age, capped at the trip length. If the trip is longer than the band and `longerTrips` is `not-covered`, days covered is 0. Payment is checked against `payment` and the visitor's answer to "how you paid".
- **Cancellation and interruption:** `amountCovered` = the smallest of trip cost, `perPerson × travellers`, and `perTrip`. `shortBy` = trip cost minus `amountCovered`.
- **Not all travellers are family and `familyOnly` is set:** the result carries the note "Only you, your spouse and your dependent children are covered".

### Result screen

1. A trip-length bar showing covered days against the trip.
2. Three result rows: medical, cancellation, interruption.
3. A row for each other travel coverage (flight delay, baggage, rental car, hotel burglary, travel accident), marked included or not and linking to the checker's tool page.
4. The certificate link and checked date.
5. The fixed footer line: *"The insurance certificate decides coverage…"*.
6. **Cards that cover this whole trip.** These are cards whose `planTrip` result is fully covered for medical, plus cancellation when the trip cost is above 0. They're merit-ordered (annual fee, then medical maximum, then name), max 3, with `AffiliateDisclosure` above them. If none cover everything, show cards that cover all the medical days, labelled as such. If none of those either, show nothing.
7. **Wording:** never "you are covered". The headline is "Your card's certificate covers X of N days" (or similar), plus the footer line.

### Pages

- **`/coverage/trip-planner`:** the full tool. `trip-planner` joins `situation` as a reserved card slug, and the validator enforces it.
  - Static explanatory copy and an FAQ-style section are server-rendered, so the page ranks for "credit card travel insurance checker".
  - The planner runs client-side. All answers stay in the browser.
- **A compact planner on each card hub** (`/coverage/<card>`), with the card preselected.
- **Entry points:** a link from `/coverage`, from every travel-situation tool page, and from the Nav "Coverage Checker" item's landing page. Added to `sitemap.ts`.

### Data sent to the browser

The planner page renders a compact list built server-side: slug, name, annual fee, image, apply link, issuer, `trip` block, and which other travel situations are included. Certificate text never goes to the browser beyond these numbers.

### Freshness and launch

- A card whose `checkedAt` is stale (over 12 months) is excluded from the planner's results and recommendations. Selecting it shows "Being rechecked".
- The planner goes live with the checker, under the same 10-card gate.

## Data workflow (how a card gets added)

1. Claude finds the current certificate on the issuer's official site. The owner
   approves each PDF download.
2. Claude reads it, fills the card's JSON file (checker entries **and** the `trip`
   block), and records page references for every fact.
3. The owner spot-checks the file against the certificate before it's committed.
   This follows the standing rule that nothing is committed before the owner's
   review.
4. Push. The validator runs in the build.

## Launch scope

**Proposed: 20 cards** that have travel insurance and are commonly searched. This
is my call; the owner can change the list.

amex-platinum, amex-gold, Amex-cobalt, amex-aeroplan, amex-aeroplan-card,
scotia-passport, scotia-gold, td-aeroplan, td-first-class,
cibc-aeroplan-infinite, cibc-aventura-gold, rbc-avion, rbc-westjet-world-elite,
bmo-eclipse, bmo-ascend-world-elite, nbc-world-elite, wealthsimple,
rogers-world-elite, mbna-rewards-world-elite, desjardins-odyssey-world.

**Launch (owner decided: A).** Everything is built on a branch (`spec/coverage-checker`
→ feature branch). The system is built first with **one card fully populated
(Cobalt)** and reviewed by the owner on localhost. **Nothing is merged to `main`
until at least 10 cards are fully populated and reviewed.** The other cards are
added in batches on the branch. After launch, further cards ship one batch per push.
The 10-card minimum was proposed by Claude and accepted by the owner.

## Left to the builder

- Component structure, styling, and the question flow's interaction details.
  Match the existing card-page look.
- Exact TypeScript types and the validator's implementation. No new dependency
  unless needed.
- Whether hubs and tool pages share a layout component.
- Meta title and description templates, within the search-phrasing intent above.
- Mobile layout. Most search traffic is on phones, so it's the primary layout.
