import Link from "next/link";
import type { Metadata } from "next";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import SeoCardActions from "@/components/SeoCardActions";
import SeoCardImage from "@/components/SeoCardImage";
import SeoLayout from "@/components/SeoLayout";

export const revalidate = 300;

const pageUrl = "https://www.clearfin.ca/best-cashback-credit-cards-canada";
const pageTitle = "Best Cash Back Credit Cards in Canada for 2026";
const pageDescription =
  "BMO or Tangerine? At $800 a month in eligible groceries, just $5 a year separates them after fees. Compare five cards for groceries, gas and bills.";

export const metadata: Metadata = {
  title: "Best Cash Back Credit Cards in Canada | 5 Cards Compared",
  description: pageDescription,
  keywords: [
    "best cash back credit cards Canada",
    "best cashback credit cards Canada",
    "cash back credit cards Canada 2026",
    "best credit card for groceries and gas Canada",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    type: "article",
    locale: "en_CA",
    siteName: "ClearFin",
  },
};

const cards = [
  {
    name: "Tangerine Money-Back Credit Card",
    issuer: "Tangerine",
    label: "Flexible no-fee option",
    detail:
      "2% cash back in two selected categories, or three when rewards are deposited to a Tangerine Savings Account; 0.5% on other purchases; $0 annual fee.",
    take:
      "A sensible pick if your largest spending categories can be covered by Tangerine's category list.",
  },
  {
    name: "CIBC Dividend Visa Infinite",
    issuer: "CIBC",
    label: "Strong for groceries and driving",
    detail:
      "4% on eligible groceries, gas and EV charging; 2% on eligible transit, dining, recurring payments and CIBC by Expedia travel; 1% on other purchases; $120 annual fee.",
    take:
      "Worth a closer look when groceries and fuel are large, predictable parts of the household budget.",
  },
  {
    name: "Scotiabank Momentum Visa Infinite",
    issuer: "Scotiabank",
    label: "Strong for groceries and recurring bills",
    detail:
      "4% on eligible groceries and recurring bill payments; 2% on eligible gas, EV charging and daily transit; 1% on other purchases; $120 annual fee.",
    take:
      "The recurring-bill category can be useful, but merchant coding and annual spending limits still matter.",
  },
  {
    name: "BMO CashBack World Elite Mastercard",
    issuer: "BMO",
    label: "Several everyday bonus categories",
    detail:
      "5% on the first $500 in eligible Canadian groceries per statement cycle, then 1%. Earn up to 4% on transit, 3% on gas and EV charging and 2% on recurring bills. Annual fee of $139.",
    take:
      "The headline rates are attractive, but check each category's monthly cap before estimating your return.",
  },
  {
    name: "SimplyCash Card from American Express",
    issuer: "American Express",
    label: "Simple no-fee Amex",
    detail:
      "2% on eligible Canadian gas and grocery purchases, with a grocery limit, and 1.25% on other eligible purchases; no annual fee.",
    take:
      "A straightforward card for someone who wants a useful base rate and shops where American Express is accepted.",
  },
];

export default function BestCashbackCreditCardsCanada() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: pageTitle,
    description: pageDescription,
    author: { "@type": "Organization", name: "ClearFin" },
    publisher: {
      "@type": "Organization",
      name: "ClearFin",
      url: "https://www.clearfin.ca",
    },
    datePublished: "2026-05-01",
    dateModified: "2026-12-15",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <SeoLayout
        title={pageTitle}
        subtitle="Choose a card using the rewards you keep after spending limits and annual fees."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Credit Cards", href: "/credit-cards" },
          { label: "Best Cashback", href: pageUrl },
        ]}
        lastUpdated="December 15, 2026"
      >
        <AffiliateDisclosure rebates />
        <h2>Which cash back credit card is best for groceries, gas or bills?</h2>
        <p>
          For groceries and recurring bills, start with <Link href="/credit-cards/scotia-momentum-infinite">Scotia Momentum Visa Infinite</Link>.
          For groceries and gas, compare <Link href="/credit-cards/cibc-dividend-infinite">CIBC Dividend Visa Infinite</Link>.
          If you want to choose your own categories without an annual fee, start with Tangerine.
        </p>
        <h2>Which cash back Mastercard pays more on $800 in groceries?</h2>
        <p>
          On $800 in eligible Canadian groceries in one statement cycle, <Link href="/credit-cards/bmo-cashback-world-elite">BMO CashBack World Elite</Link> earns
          $25 on the first $500 at 5% and $3 on the remaining $300 at 1%. That’s $28.
          With groceries selected, <Link href="/credit-cards/tangerine-money-back">Tangerine Money-Back</Link> earns $16 at 2%.
        </p>
        <p>
          Repeat that spending for 12 cycles and BMO returns $197 after its $139 annual fee.
          Tangerine returns $192. The difference is just $5 a year on groceries alone.
          This example excludes welcome offers, interest, fee rebates and other purchases.
          Check how your supermarket is classified before counting on the bonus.
        </p>
        <p>
          At the same $800 each cycle, the no-fee <Link href="/credit-cards/bmo-cashback">BMO CashBack Mastercard</Link> earns $16.50 per statement, or $198 annually.
          See <Link href="/best-grocery-credit-cards-canada#grocery-study">how uneven grocery spending changes the ranking</Link>.
        </p>
        <h2>When does the no-fee Mastercard win?</h2>
        <p>
          At $1,000 in eligible groceries per statement cycle, BMO earns $30 and Tangerine earns $20 with groceries selected.
          Over 12 cycles, BMO keeps $221 after the $139 fee and Tangerine returns $240. Tangerine wins by $19 because
          each extra grocery dollar above BMO’s $500 cap earns 2% with Tangerine and 1% with BMO.
          See <Link href="/best-no-fee-credit-cards-canada">other cards with no annual fee</Link> if you spend more outside the bonus categories.
        </p>
        <h2>Is a $120 annual fee worth it for 4% cash back on groceries?</h2>
        <p>
          Compared with a free 2% card, you break even at $500 a month in eligible groceries.
          The extra 2% on $6,000 a year covers the $120 fee. At $600 a month you come out $24 ahead per year.
          This assumes both rates apply to every dollar, you pay in full and you use no other benefits or rebates.{" "}
          <Link href="/tools/annual-fee-calculator">Try the annual fee calculator with your own spending and monthly cap.</Link>
        </p>
        <h2>Five cash back cards worth comparing</h2>
        <p>We grouped these five cards by spending habits and excluded temporary welcome bonuses. Confirm current fees and eligibility with each issuer before applying.</p>

        <div className="seo-card-grid">
          {cards.map((card) => (
            <div className="seo-card-box" key={card.name}>
              <div className="seo-card-box-rank">{card.label}</div>
              <SeoCardImage name={card.name} />
              <div className="seo-card-box-name">{card.name}</div>
              <div className="seo-card-box-issuer">{card.issuer}</div>
              <div className="seo-card-box-detail">{card.detail}</div>
              <div className="seo-card-box-highlight">{card.take}</div>
              <SeoCardActions name={card.name} />
            </div>
          ))}
        </div>


        <h2>Quick comparison</h2>
        <div className="seo-table-wrap">
          <table className="seo-table">
            <thead>
              <tr>
                <th>Card</th>
                <th>Annual fee</th>
                <th>Useful when...</th>
                <th>Watch for...</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Tangerine Money-Back</td>
                <td>$0</td>
                <td>You want to choose your own bonus categories</td>
                <td>Only 0.5% outside selected categories</td>
              </tr>
              <tr>
                <td>CIBC Dividend Visa Infinite</td>
                <td>$120</td>
                <td>Groceries and gas or EV charging are major expenses</td>
                <td>Income requirement and category limits</td>
              </tr>
              <tr>
                <td>Scotia Momentum Visa Infinite</td>
                <td>$120</td>
                <td>You have large grocery and recurring-bill spending</td>
                <td>Accelerated rates have annual limits</td>
              </tr>
              <tr>
                <td>BMO CashBack World Elite</td>
                <td>$139</td>
                <td>You spend across groceries, transit, gas and bills</td>
                <td>Monthly category caps can change the result</td>
              </tr>
              <tr>
                <td>SimplyCash from Amex</td>
                <td>$0</td>
                <td>You value a 1.25% base rate with gas and grocery bonuses</td>
                <td>Amex acceptance and the grocery limit</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>How to choose without guessing</h2>
        <h3>Start with the categories on your real statements</h3>
        <p>
          Add up three ordinary months of groceries, gas, transit, dining,
          recurring bills and everything else. Do not use a month with a major
          vacation or renovation unless that is typical for you. A category
          card only helps when your spending repeatedly lands in its strongest
          categories.
        </p>

        <h3>Check the cap, not only the percentage</h3>
        <p>
          BMO and several other issuers place monthly or annual limits on their
          highest rates. After the limit, the card earns a lower rate. That does
          not make the card bad; it means the headline percentage is not the
          whole calculation.
        </p>

        <h3>Make the annual fee earn its place</h3>
        <p>
          Compare a fee card with a realistic no-fee alternative. If a $120
          card earns only $70 more for your spending, the no-fee card leaves you
          ahead. Count insurance or other benefits only when you would have paid
          for an equivalent benefit yourself.
        </p>

        <h3>Do not carry interest for rewards</h3>
        <p>
          Rewards are valuable only when the account is managed well. Interest
          on a carried balance can quickly exceed the cash back earned. If you
          expect to carry a balance, compare low-interest cards before rewards
          cards.
        </p>

        <h2>A simple example</h2>
        <p>
          Suppose most of your monthly card spending is groceries and
          pre-authorized bills. Scotia Momentum may deserve a calculation
          because both categories earn its top published rate. If your spending
          is lighter and spread across restaurants, transit and home
          improvement, Tangerine&apos;s selectable categories may be easier to
          justify because there is no annual fee. The right answer comes from
          the spending pattern, not the louder advertisement.
        </p>
        <p>
          Try the{" "}
          <Link href="/credit-card-calculator-canada">
            ClearFin cash back calculator
          </Link>{" "}
          with your own numbers, then confirm the current offer, category
          definitions and limits on the issuer&apos;s website before applying.
        </p>

        <h2>Official sources</h2>
        <p>
          We checked the current product information on the official pages for{" "}
          <a
            href="https://www.tangerine.ca/en/personal/spend/credit-cards/money-back-credit-card"
            target="_blank"
            rel="noopener noreferrer"
          >
            Tangerine
          </a>
          ,{" "}
          <a
            href="https://www.cibc.com/en/personal-banking/credit-cards/cash-back-cards.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            CIBC
          </a>
          ,{" "}
          <a
            href="https://www.scotiabank.com/ca/en/personal/credit-cards/visa/momentum-infinite-card.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Scotiabank
          </a>
          ,{" "}
          <a
            href="https://www.bmo.com/en-ca/main/personal/credit-cards/bmo-cashback-world-elite-mastercard/"
            target="_blank"
            rel="noopener noreferrer"
          >
            BMO
          </a>
          , and{" "}
          <a
            href="https://www.americanexpress.com/en-ca/credit-cards/simply-cash/"
            target="_blank"
            rel="noopener noreferrer"
          >
            American Express
          </a>
          .
        </p>
      </SeoLayout>
    </>
  );
}
