import { getCatalogDisplayMap } from "@/lib/cardDetail";
import { STORES } from "@/lib/rewards/stores";
import type { CardRules } from "@/lib/rewards/types";

export default async function RewardCoverage({ cards }: { cards: CardRules[] }) {
  const map = await getCatalogDisplayMap();
  if (!cards.length) return null;
  return (
    <details>
      <summary>Card rates, eligibility and issuer sources ({cards.length})</summary>
      <p>
        We include cards with reviewed earning rules and spending limits. Your filters can narrow this list. Income
        figures come from our catalogue. Check all eligibility requirements with the issuer.
      </p>
      {[...cards]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((card) => {
          const entry = map[card.id];
          const income = [
            entry?.minIncome ? "$" + entry.minIncome.toLocaleString("en-CA") + " personal" : "",
            entry?.minHouseholdIncome ? "$" + entry.minHouseholdIncome.toLocaleString("en-CA") + " household" : "",
          ].filter(Boolean);
          return (
            <details key={card.id}>
              <summary>
                {card.name} · {card.fee.annual ? "$" + card.fee.annual + " per year" : "No annual fee"}
              </summary>
              <p>
                {card.earn.map((rule, i) => {
                  const target = rule.choose
                    ? "selected categories"
                    : (rule.stores?.map(id => STORES[id]?.name ?? id).join(", ") ??
                      rule.categories?.map((c) => (c === "all" ? "other eligible purchases" : c)).join(", "));
                  const rate = rule.points != null ? (rule.points === 2/3 ? "1 point/$1.50" : rule.points + (rule.points === 1 ? " point/$1" : " points/$1")) : rule.percent + "%";
                  return (
                    <span key={i}>
                      <strong>{rate}</strong> · {target}
                      {rule.cap && " · up to $" + rule.cap.spend.toLocaleString("en-CA") + " per " + rule.cap.per}
                      {rule.pool && " (shared limit)"}
                      <br />
                    </span>
                  );
                })}
              </p>
              <p>
                {card.valuation && <><strong>{card.valuation}</strong><br/></>}
                {card.nextFee && <>Standard annual fee changes to ${card.nextFee.annual} on {card.nextFee.effective}.<br/></>}
                {card.notes || card.earn.map(rule => rule.note).filter(Boolean).join(" ")}
                {card.fee.quebec != null && " Quebec annual fee $" + card.fee.quebec + "."}
                <br />
                {income.length
                  ? "Minimum income · " + income.join(" or ")
                  : "Check income requirements with issuer"}
                <br />
                {card.sources.map((source, i) => (
                  <span key={source.url}>
                    {i > 0 && " · "}
                    <a href={source.url}>Issuer source {i + 1}</a> (checked {source.checked})
                  </span>
                ))}
              </p>
            </details>
          );
        })}
    </details>
  );
}
