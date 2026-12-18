import { fmtReward, type CardDef, type getBreakdown } from "@/lib/cards";

export default function RewardMethod({ card, rows }: {
  card: CardDef;
  rows: ReturnType<typeof getBreakdown>["rows"];
}) {
  const rules = card.rewardRules;
  const split = rows.filter(row => row.tiers.length > 1);
  return (
    <details style={{ marginTop: 12, color: "#475569", fontSize: 14, lineHeight: 1.55 }}>
      <summary style={{ cursor: "pointer", color: "#0066c9", fontWeight: 600 }}>
        {rules ? (split.length ? "How spending limits affect your rate" : "Reviewed rates and assumptions") : "Category estimate · limits excluded"}
      </summary>
      {split.map(row => (
        <div key={row.key} style={{ marginTop: 8 }}>
          <strong>{row.label}</strong> · {row.tiers.map(t => fmtReward(t.spend) + " at " + Number((t.bps / 100).toFixed(3)) + "%").join(" + ")} per year
        </div>
      ))}
      <div style={{ marginTop: 8 }}>
        {rules ? "Rates reflect the annual average after applicable limits, assuming equal monthly spending. " : "This card uses category rates. Spending limits may reduce actual rewards. "}
        We assume eligible purchases, standard fees outside Quebec and no store-specific bonuses. Other purchases earn the general rate.
      </div>
      {rules && <div style={{ marginTop: 8 }}>
        {rules.valuation && <><strong>{rules.valuation}</strong><br/></>}
        {rules.nextFee && <>Standard annual fee changes to ${rules.nextFee.annual} on {rules.nextFee.effective}.<br/></>}
        {rules.notes || rules.earn.map(rule => rule.note).filter(Boolean).join(" ")}{" "}
        {rules.sources.map((source, i) => <a key={source.url} style={{ color: "#0066c9", textDecoration: "underline" }} href={source.url} target="_blank" rel="noopener noreferrer">Issuer source {i+1}{" "}</a>)}
      </div>}
    </details>
  );
}
