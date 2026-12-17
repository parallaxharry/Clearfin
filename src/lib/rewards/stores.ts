import type { Network } from "./types";

/*
 * Stores the tools ask about and the card networks each accepts in Canada.
 * How a particular issuer codes a store (e.g. wholesale clubs not counting as
 * groceries) belongs in that card's rule file as excludeStores, because it
 * comes from that issuer's terms. "secondary" sources are reputable guides used
 * where the store itself publishes no list; recheck them when a store changes.
 */
export interface Store {
  id: string;
  name: string;
  networks: Network[];
  source: { url: string; kind: "official" | "secondary"; checked: string };
}

const ALL: Network[] = ["visa", "mastercard", "amex"];
const checked = "2026-12-17";
const LOBLAW_SRC = { url: "https://milesopedia.com/en/guide/american-express-cards-acceptance-canada-quebec/", kind: "secondary" as const, checked };
const SOBEYS_SRC = { url: "https://flytrippers.com/grocery-stores-accept-american-express-cards-canada", kind: "secondary" as const, checked };
const COSTCO_SRC = { url: "https://borrowell.com/blog/what-credit-cards-does-costco-accept-canada", kind: "secondary" as const, checked };

export const STORES: Record<string, Store> = {
  costco: { id: "costco", name: "Costco warehouse", networks: ["mastercard"], source: COSTCO_SRC },
  "costco-gas": { id: "costco-gas", name: "Costco gas", networks: ["mastercard"], source: COSTCO_SRC },
  "costco-online": { id: "costco-online", name: "Costco.ca", networks: ["mastercard", "visa"], source: COSTCO_SRC },
  walmart: { id: "walmart", name: "Walmart", networks: ALL, source: { url: "https://www.walmart.ca/en/help/article/payments/6d8385a305a740a79fd514ec22d2e9b9", kind: "official", checked } },
  superstore: { id: "superstore", name: "Real Canadian Superstore", networks: ["visa", "mastercard"], source: LOBLAW_SRC },
  "no-frills": { id: "no-frills", name: "No Frills", networks: ["visa", "mastercard"], source: LOBLAW_SRC },
  loblaws: { id: "loblaws", name: "Loblaws", networks: ["visa", "mastercard"], source: LOBLAW_SRC },
  sobeys: { id: "sobeys", name: "Sobeys", networks: ALL, source: SOBEYS_SRC },
  safeway: { id: "safeway", name: "Safeway", networks: ALL, source: SOBEYS_SRC },
  freshco: { id: "freshco", name: "FreshCo", networks: ALL, source: SOBEYS_SRC },
};

/** Loblaw grocery banners where PC Optimum card bonuses apply. */
export const LOBLAW_GROCERY = ["superstore", "no-frills", "loblaws"];

/** Networks a store accepts; a store not in the table accepts all three. */
export function storeNetworks(id: string | undefined): Network[] {
  return (id && STORES[id]?.networks) || ALL;
}
