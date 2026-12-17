import { ANALYTICS_CONSENT_KEY, readConsent } from "./trackingConsent";

type Action = "grocery_start" | "grocery_review" | "pair_start" | "pair_review" | "costco_start" | "costco_review" | "annual_fee_start" | "annual_fee_compare" | "calculator_start" | "calculator_complete" | "comparison_complete" | "issuer_click" | "generate_lead";
type Placement = "grocery" | "pair" | "costco" | "annual_fee" | "calculator" | "comparison" | "card_review" | "guide" | "top_picks" | "waitlist";

// One command reaches both GA4 destinations. Never include form values or URLs.
export function trackGa(action: Action, placement: Placement) {
  if (typeof window === "undefined" || readConsent(ANALYTICS_CONSENT_KEY) !== "granted") return;
  try {
    window.gtag?.("event", action, { placement });
  } catch {
    // Analytics must not interrupt navigation or calculations.
  }
}
