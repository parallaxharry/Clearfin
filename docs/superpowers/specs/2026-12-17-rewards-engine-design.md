# Shared rewards engine (approved 2026-12-17, option A)

**Why:** the calculator, compare, chatbot and the tools (grocery finder, two-card, Costco) each had their own hand-typed rates and caps, and they disagreed. One engine fed by one set of checked card files keeps every tool consistent and lets them grow to the whole catalogue.

**Data:** `content/rewards/<card-id>.json`, one per card, each rule checked on the issuer's own pages (`sources` with dates). Validated at build (`src/lib/rewards/validate.ts`); an invalid file fails the build. Store networks live in `src/lib/rewards/stores.ts` with official or labelled secondary sources.

**Engine:** `src/lib/rewards/engine.ts`. `valueCards(cards, spend, {quebec})` and `rankSets(cards, spend, {size, keep})`. Yearly budgets assumed even per month (monthly cap = 12 x cap). Highest rate first; a capped pool goes first to lines with the worst fallback; a store that refuses a network earns nothing and is reported unpaid. Money rounded once per set.

**Non-goals / anti-goals:** never ranks by affiliate payout (test enforced: the engine may not reference payout/affiliate data); no unverified rates; welcome bonuses not modelled.

**Phases:** 1 engine + first 8 cards (done) · 2 grocery finder for Visa/Amex · 3 two-card over all checked cards · 4 Costco "pick your card" · 5 calculator/compare on the engine.
