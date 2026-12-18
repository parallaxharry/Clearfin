import { getCatalogDisplayMap } from "@/lib/cardDetail";
import type { CardRules } from "@/lib/rewards/types";

export default async function RewardCoverage({ cards }: { cards: CardRules[] }) {
  const map = await getCatalogDisplayMap();
  if (!cards.length) return null;
  return (
    <details>
      <summary>Card eligibility and issuer sources ({cards.length})</summary>
      <p>
        We include cards with reviewed earning rules and spending limits. Your filters can narrow this list. Income
        figures come from our catalogue. Check all eligibility requirements with the issuer.
      </p>
      {cards.map((card) => {
        const entry = map[card.id];
        const income = [
          entry?.minIncome ? "$" + entry.minIncome.toLocaleString("en-CA") + " personal" : "",
          entry?.minHouseholdIncome ? "$" + entry.minHouseholdIncome.toLocaleString("en-CA") + " household" : "",
        ].filter(Boolean);
        return (
          <p key={card.id}>
            <strong>{card.name}</strong>
            <br />
            {income.length ? "Minimum income · " + income.join(" or ") : "Check income requirements with issuer"}
            <br />
            {card.sources.map((source, i) => (
              <span key={source.url}>
                {i > 0 && " · "}
                <a href={source.url}>Issuer source {i + 1}</a> (checked {source.checked})
              </span>
            ))}
          </p>
        );
      })}
    </details>
  );
}
