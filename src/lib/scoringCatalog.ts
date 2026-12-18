import { getCatalogDisplayMap } from "@/lib/cardDetail";
import { loadRewardCards } from "./rewards/files";

// Only scoring pages need rule data. Do not mutate React's cached catalogue,
// and preserve reviewed rules even when an individual database row is absent.
export async function getScoringCatalog() {
  const catalog = { ...await getCatalogDisplayMap() };
  for (const rules of loadRewardCards()) {
    if (catalog[rules.id]?.isActive === false) continue;
    const row = catalog[rules.id] ?? {
      name: rules.name, issuer: rules.issuer, img: null, badge: null, bankUrl: null,
      rewards: [], minIncome: null, minHouseholdIncome: null, creditMin: null,
    };
    catalog[rules.id] = { ...row, rewardRules: rules };
  }
  return catalog;
}
