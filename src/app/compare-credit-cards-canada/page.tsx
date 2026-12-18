import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import Nav from "@/components/Nav";
import CompareSection from "@/components/CompareSection";
import { SpendProvider } from "@/context/SpendContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getScoringCatalog } from "@/lib/scoringCatalog";
import styles from "../ToolSeoSupport.module.css";

// ISR: card display refreshes from Supabase card_catalog every ~5 min.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Canadian Credit Card Comparison: Fees & Rewards | ClearFin",
  description:
    "Compare two Canadian credit cards side by side using your spending. See rewards by category, annual fees and estimated net annual value.",
  keywords: [
    "compare credit cards in Canada",
    "Canadian credit card comparison",
    "credit card comparison Canada",
    "compare credit cards side by side",
  ],
  alternates: { canonical: "/compare-credit-cards-canada" },
  openGraph: {
    title: "Canadian Credit Card Comparison: Fees & Rewards | ClearFin",
    description:
      "Compare two Canadian credit cards side by side using your spending, including rewards by category, annual fees and estimated net value.",
    url: "https://www.clearfin.ca/compare-credit-cards-canada",
    siteName: "ClearFin",
    type: "website",
    locale: "en_CA",
  },
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "ClearFin Credit Card Comparison Tool",
  "@id": "https://www.clearfin.ca/compare-credit-cards-canada#tool",
  isAccessibleForFree: true,
  inLanguage: "en-CA",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  url: "https://www.clearfin.ca/compare-credit-cards-canada",
  description:
    "Compare two Canadian credit cards side by side using your spending, including rewards by category, annual fees, and estimated net annual value.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
  creator: { "@id": "https://www.clearfin.ca/#organization" },
};

export default async function CompareCreditCardsPage() {
  const catalog = await getScoringCatalog();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <div className="grain" />
      <Nav />

      <main>
        <h1 className="sr-only">Canadian credit card comparison: compare two cards side by side</h1>

        <SpendProvider>
          <CatalogProvider map={catalog}>
            <CompareSection />
          </CatalogProvider>
        </SpendProvider>

        <div className={styles.support} aria-labelledby="how-clearfin-compares">
          <div className={styles.grid}>
            <div>
              <p className={styles.eyebrow}>How the comparison works</p>
              <h2 id="how-clearfin-compares" className={styles.heading}>
                When is a higher annual fee worth paying?
              </h2>
              <div className={styles.body}>
                <p>
                  <strong>A higher fee pays off when the extra rewards and benefits you use exceed the fee difference.</strong>{" "}
                  For two cash back cards, divide the extra annual fee by the difference in rates.
                  A $60 fee for 2% instead of a free 1.5% card breaks even at $60 ÷ 0.005 = $12,000 a year,
                  or $1,000 a month. This assumes both rates apply to every dollar, you pay in full and there are no other benefits.
                </p>
                <p>
                  Use the <Link href="/credit-card-calculator-canada">free rewards calculator</Link> to enter your spending,
                  then compare two Canadian credit cards here. ClearFin estimates a year of rewards by category and subtracts
                  each annual fee. If a bonus resets every statement, check the <Link href="/best-grocery-credit-cards-canada#grocery-study">grocery spending example</Link> before relying on an average.
                </p>
                <p>
                  Reward values are estimates, not guaranteed cash returns. Merchant coding, earning
                  caps, redemption choices, issuer program changes and eligibility rules can all change
                  what a card ultimately delivers. ClearFin keeps those assumptions visible so the
                  comparison stays useful without pretending every reward point has one fixed value.
                </p>
              </div>
            </div>

            <aside className={styles.aside}>
              <h2 className={styles.asideTitle}>What to compare before applying</h2>
              <div className={styles.asideItems}>
                <div>
                  <h3>Rewards where you actually spend</h3>
                  <p>Look beyond the largest advertised multiplier and check the categories that make up most of your budget.</p>
                </div>
                <div>
                  <h3>Annual fee after the first year</h3>
                  <p>A first-year waiver can be useful, but the ongoing fee matters when deciding whether a card is worth keeping.</p>
                </div>
                <div>
                  <h3>Eligibility and issuer terms</h3>
                  <p>Income, credit history and issuer underwriting still determine approval. A ClearFin ranking is not an approval guarantee.</p>
                </div>
              </div>
            </aside>
          </div>

          <div className={styles.foot}>
            Planning to keep both cards? The <Link href="/tools/two-card-calculator">two-card calculator</Link> shows which one to use for each category. To find a single card, use the{" "}
            <Link href="/credit-card-calculator-canada">
              Canadian credit card rewards calculator
            </Link>
            {" "}or browse our{" "}
            <Link href="/best-credit-cards-canada">
              best credit cards in Canada guide
            </Link>
            . You can also review the{" "}
            <Link href="/credit-card-rewards-canada-guide">
              ClearFin rewards methodology
            </Link>
            {" "}to see how estimated reward values are calculated.
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
