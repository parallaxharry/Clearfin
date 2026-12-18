import { getRewardCards } from "@/lib/rewards/catalog";
import RewardCoverage from "../RewardCoverage";
import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import Pair from "./Pair";
import s from "../tools.module.css";

const title = "Best Two-Card Combination Calculator Canada | ClearFin";
const description = "Compare Canadian cash back card pairs against one card using monthly spending, category limits and annual fees. See which card to use for each purchase.";
const url = "https://www.clearfin.ca/tools/two-card-calculator";
export const metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };

export const revalidate = 300;

export default async function PairPage() {
  const cards = await getRewardCards();
  return <><Nav /><main className={s.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url,
      applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "en-CA",
      offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }
    }) }} />
    <Link href="/tools" className={s.label}>← All tools</Link>
    <h1>Two-card rewards calculator</h1>
    <p>Is a second card worth carrying? We test every pair of the cards whose terms we have checked, using your monthly budget.</p>
    <Pair cards={cards} />
    <div className={s.notes} style={{marginTop:20}}>
      <h2>How we choose the best combination</h2>
      <p>We assign each dollar once, starting with the highest available rate, and subtract each card’s regular fee. We compare the winning pair with the best single card. If you choose a card to keep, we compare adding a second card with using your selected card alone.</p>
      <details><summary>Which cards, rates and limits are included?</summary>
        <p><a href="https://www.bmo.com/popups/main/personal/credit-cards/terms-and-conditions-en/">BMO CashBack Mastercard</a> earns 3% on the first $500 of groceries and 1% on the first $500 of recurring bills each statement cycle, then 0.5%. Other purchases earn 0.5%.</p>
        <p><a href="https://www.simplii.com/en/credit-cards/cash-back-visa.html">Simplii Cash Back Visa</a> earns 4% on the first $5,000 of dining per year and 1.5% on a shared $15,000 for eligible gas, groceries, drugstores and recurring payments. Other spending earns 0.5%, including amounts above the limits. Excluded for Quebec.</p>
        <p><a href="https://www.tangerine.ca/en/personal/spend/credit-cards/money-back-credit-card">Tangerine Money-Back</a> earns 2% in two selected categories and 0.5% elsewhere. We test every choice of two categories. We exclude the optional third category.</p>
        <p><a href="https://www.americanexpress.com/en-ca/credit-cards/simply-cash/">Amex SimplyCash</a> earns 2% on gas and the first $15,000 of groceries per year, then 1.25% on excess groceries and other purchases.</p>
        <p><a href="https://www.americanexpress.com/en-ca/credit-cards/simply-cash-preferred/">Amex SimplyCash Preferred</a> earns 4% on gas and the first $30,000 of groceries per year, then 2% on excess groceries and other purchases. We deduct $119.88 a year ($119 in Quebec). BMO CashBack World Elite is the only other card with a fee.</p>
        <p><a href="https://www.bmo.com/en-ca/main/personal/credit-cards/bmo-cashback-world-elite-mastercard/">BMO CashBack World Elite</a> earns 5% on the first $500 of groceries, 3% on the first $300 of gas and 2% on the first $500 of recurring bills each statement cycle, then 1%. We deduct the $139 annual fee.</p>
        <p><a href="https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/costco-mastercard.html">CIBC Costco Mastercard</a> earns 3% on dining, 2% on gas within a $5,000 yearly limit, and 1% elsewhere. It needs a Costco membership, so it is only included when you tick that box.</p>
        <p><a href="https://www.pcfinancial.ca/en/credit-cards/world-elite/">PC World Elite Mastercard</a> earns 10 PC Optimum points per dollar here (1% at $10 per 10,000 points). Its higher grocery rate only applies at Loblaw stores, so use the <Link href="/tools/grocery-card-finder">grocery store finder</Link> for that.</p>
      </details>
      <details><summary>When might my actual rewards differ?</summary>
        <p>These estimates use 12 equal statement cycles in CAD, full payment each month, unused limits at the start of the year and eligible Canadian merchants that accept the chosen cards. Enter only purchases earning base rates under Other. Keep drugstore spending outside this estimate. Uneven spending, merchant coding, transaction sizes and rounding can change rewards.</p>
        <p>We exclude welcome offers, fee waivers and insurance. The shortlist does not check your eligibility or cover the entire market. Verify terms with the issuer before applying.</p></details>
      <p>For a wider selection, try the <Link href="/credit-card-calculator-canada">rewards calculator</Link>. Shopping at a warehouse? Use the <Link href="/tools/costco-rewards-calculator">Costco calculator</Link>.</p>
      <RewardCoverage cards={cards} />
    </div>
  </main><SiteFooter /></>;
}
