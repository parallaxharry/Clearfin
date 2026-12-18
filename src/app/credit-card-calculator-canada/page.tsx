import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import Nav from "@/components/Nav";
import InteractiveTool from "@/components/InteractiveTool";
import { SpendProvider } from "@/context/SpendContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getScoringCatalog } from "@/lib/scoringCatalog";
import styles from "../ToolSeoSupport.module.css";

// ISR: card display refreshes from Supabase card_catalog every ~5 min.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Credit Card Rewards Calculator Canada | Cash Back & Points",
  description:
    "Compare cash back and points on Canadian credit cards after annual fees. Enter your monthly spending or use a sample budget. Free, with no signup.",
  keywords: [
    "credit card calculator Canada",
    "credit card rewards calculator Canada",
    "cash back calculator Canada",
    "best credit card for my spending Canada",
  ],
  alternates: { canonical: "/credit-card-calculator-canada" },
  openGraph: {
    title: "Credit Card Rewards Calculator Canada | Cash Back & Points",
    description:
      "Compare cash back and points on Canadian credit cards after annual fees. Enter your monthly spending or use a sample budget. Free, with no signup.",
    url: "https://www.clearfin.ca/credit-card-calculator-canada",
    siteName: "ClearFin",
    type: "website",
    locale: "en_CA",
  },
};

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "ClearFin Credit Card Rewards Calculator Canada",
  "@id": "https://www.clearfin.ca/credit-card-calculator-canada#tool",
  isAccessibleForFree: true,
  inLanguage: "en-CA",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  url: "https://www.clearfin.ca/credit-card-calculator-canada",
  description:
    "Estimate which Canadian credit cards may deliver more annual reward value based on your monthly spending, annual fees and issuer-published income requirements.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "CAD",
  },
  creator: { "@id": "https://www.clearfin.ca/#organization" },
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to compare Canadian credit cards for your spending with ClearFin",
  description:
    "Enter your spending and income profile, then review Canadian credit cards ranked by estimated annual reward value after fees.",
  totalTime: "PT1M",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Start the ClearFin calculator",
      text: "Open the calculator. No signup or card number is required to use the comparison tool.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Enter your monthly spending",
      text: "Choose a sample budget or enter five monthly amounts for dining, groceries, gas, travel and other purchases.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Enter your personal and household income",
      text: "Provide approximate annual personal and household income so cards with issuer-published income requirements can be matched using either qualifying route where available.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Review the ranked cards",
      text: "Compare estimated annual reward value after annual fees and review each card's current issuer terms before applying.",
    },
  ],
};

export default async function CalculatorPage() {
  const catalog = await getScoringCatalog();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <div className="grain" />
      <Nav />

      <main>
        <h1 className="sr-only">Credit card rewards calculator for Canada</h1>

        <SpendProvider>
          <CatalogProvider map={catalog}>
            <InteractiveTool standalone />
          </CatalogProvider>
        </SpendProvider>

        <div className={styles.support} aria-labelledby="calculator-method">
          <div className={styles.grid}>
            <div>
              <p className={styles.eyebrow}>Cash back and points</p>
              <h2 id="calculator-method" className={styles.heading}>
                How do I calculate annual credit card rewards after fees?
              </h2>
              <div className={styles.body}>
                <p>
                  <strong>Add up the rewards for each spending category and subtract the annual fee.</strong>{" "}
                  ClearFin’s free Canadian credit card calculator estimates this for you using monthly spending.
                  You can try a sample budget without signing up or entering a card number.
                </p>
                <p>
                  Enter monthly amounts for dining, groceries, gas, travel and other purchases, or choose a sample budget. We use personal and household income to check published income thresholds. Reviewed cards include applicable spending limits over 12 equal months. Category estimates use flat rates within each category. For store-specific rewards, try the <Link href="/tools/grocery-card-finder">grocery store finder</Link>.
                </p>
                <p>
                  <strong>Example using $750 a month.</strong> At a flat 2% cash back, $750 × 12 × 0.02 earns $180.
                  After a $60 annual fee, you keep $120. A no-fee card earning 1.5% would return $135,
                  or $15 more. The two cards break even at $1,000 a month. Both examples assume eligible purchases, no caps or bonuses and payment in full.
                  See <Link href="/blog/cash-back-calculator-canada">how to calculate cash back by category</Link>.
                </p>
                <p>
                  <strong>How do you calculate the cash value of points?</strong> Multiply your annual points by the value per point in dollars.
                  If 10,000 points buy $100 of travel, each point is worth 1 cent. If they buy a $70 gift card, each is worth 0.7 cents.
                  See <Link href="/credit-card-rewards-canada-guide">how to calculate points from monthly spending</Link>.
                </p>
                <p>
                  Results are estimates. Merchant
                  category coding, reward caps, point valuations, redemption choices and issuer terms
                  can change the final result. ClearFin does not use estimated credit-score ranges as
                  hard approval cutoffs; the card issuer makes the actual approval decision.
                </p>
              </div>
            </div>

            <aside className={styles.aside}>
              <h2 className={styles.asideTitle}>What you&apos;ll need</h2>
              <div className={styles.asideItems}>
                <div>
                  <h3>Your approximate monthly spending</h3>
                  <p>A reasonable estimate is enough. You can adjust the amounts and rerun the calculator whenever your spending changes.</p>
                </div>
                <div>
                  <h3>Personal and household income</h3>
                  <p>These help match issuer-published income requirements. They do not pre-qualify you for a card and are not an approval decision.</p>
                </div>
                <div>
                  <h3>No signup or card numbers</h3>
                  <p>You can use the calculator without creating an account or entering existing credit-card numbers.</p>
                </div>
              </div>
            </aside>
          </div>

          <div className={styles.foot}>
            <Link href="/tools/annual-fee-calculator">Check when an annual fee pays off</Link>.{" "}
            If your grocery spending varies, check <Link href="/best-grocery-credit-cards-canada#grocery-study">how billing cycles affect cash back</Link> before using a monthly average.{" "}
            To split purchases across two cards, use the <Link href="/tools/two-card-calculator">two-card calculator</Link>. To choose one, open the{" "}
            <Link href="/compare-credit-cards-canada">
              side-by-side Canadian credit card comparison
            </Link>
            . For broader research, see our{" "}
            <Link href="/best-credit-cards-canada">
              best credit cards in Canada guide
            </Link>
            {" "}and our{" "}
            <Link href="/credit-card-rewards-canada-guide">
              reward-value methodology
            </Link>
            .
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
