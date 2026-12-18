import { getRewardCards } from "@/lib/rewards/catalog";
import RewardCoverage from "../RewardCoverage";
import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import Finder from "./Finder";
import s from "../tools.module.css";

const title = "Grocery Store Credit Card Finder Canada | ClearFin";
const description = "Compare grocery rewards at Costco, Walmart, Superstore, Sobeys and more. Estimate annual cash back or points value after spending caps and fees.";
const url = "https://www.clearfin.ca/tools/grocery-card-finder";
export const metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };

export const revalidate = 300;

export default async function GroceryPage() {
  const cards = await getRewardCards();
  return <><Nav /><main className={s.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url,
      applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "en-CA",
      offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }
    }) }} />
    <Link href="/tools" className={s.label}>← All tools</Link>
    <h1>Grocery store card finder</h1>
    <p>Compare Mastercard, Visa and Amex cards for the stores you actually shop at. Each card only counts where the store accepts it. Choose your stores and edit the sample amounts.</p>
    <Finder cards={cards} />
    <div className={s.notes}>
      <h2>Does every grocery run earn a grocery bonus?</h2>
      <p>No. The checkout’s merchant category matters. A $500 monthly shop at a qualifying supermarket earns an estimated $180 a year on the BMO CashBack Mastercard. At a Costco warehouse the same spending earns $30 at the base rate.</p>
      <details><summary>Which stores count as grocery?</summary>
        <p>We treat Costco warehouses as general spending: card issuers count them as wholesale clubs, not grocery stores. Walmart starts at the base rate because coding varies by location. Check a posted purchase before switching on the grocery rate. The Amex SimplyCash cards never pay their grocery rate at Walmart or Costco, because Amex excludes superstores, wholesale clubs and general merchandise retailers. We assume the other supermarkets qualify.</p>
        <p>Not every store takes every card. Costco warehouses take Mastercard only. Real Canadian Superstore, No Frills and Loblaws do not take Amex. A card earns nothing at a store that refuses it, and we list those stores under the card.</p>
        <p>We assume participating Superstore and No Frills locations earn PC partner rates. Online orders, delivery apps, gas stations and pharmacies can code differently. For online or fuel spending, use the <Link href="/tools/costco-rewards-calculator">Costco calculator</Link>.</p></details>
      <details><summary>How are spending caps and fees applied?</summary>
        <p>We use 12 identical monthly statements in Canadian dollars. Each BMO card has one $500 grocery limit per cycle across all your stores. We apply the base rate above that limit. Yearly caps apply too: $15,000 of groceries on the SimplyCash Card, $30,000 on SimplyCash Preferred, and $15,000 shared across gas, groceries, drugstores and recurring bills on Simplii. We deduct the full regular annual fee once. The Costco card appears only with warehouse spending and assumes an existing membership.</p>
        <p>PC Optimum points are valued at $10 per 10,000 points redeemed for eligible purchases. The estimate includes unredeemed fractions of that threshold. We exclude membership rewards, interest, welcome bonuses, fee waivers and other spending. Ties show lower fees first.</p></details>
      <details><summary>Card terms and eligibility</summary>
        <p>Rankings compare the cards whose terms we have checked so far. We assume eligible purchases and payment in full. World Elite cards may have income requirements. Verify merchant acceptance, eligibility and rates with the issuer.</p>
        <p><a href="https://www.bmo.com/popups/main/personal/credit-cards/terms-and-conditions-en/">BMO CashBack terms</a> · <a href="https://www.bmo.com/en-ca/main/personal/credit-cards/bmo-cashback-world-elite-mastercard/">BMO World Elite</a> · <a href="https://www.tangerine.ca/en/personal/spend/credit-cards/money-back-credit-card">Tangerine</a> · <a href="https://www.simplii.com/en/credit-cards/cash-back-visa.html">Simplii</a> · <a href="https://www.americanexpress.com/en-ca/credit-cards/simply-cash/">Amex SimplyCash</a> · <a href="https://www.americanexpress.com/en-ca/credit-cards/simply-cash-preferred/">SimplyCash Preferred</a> · <a href="https://www.pcfinancial.ca/en/credit-cards/world-elite/">PC Financial</a> · <a href="https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/costco-mastercard.html">CIBC Costco</a></p></details>
      <p>See our <Link href="/best-grocery-credit-cards-canada#grocery-study">grocery spending study</Link> or <Link href="/tools/two-card-calculator">compare two cards together</Link>.</p>
      <RewardCoverage cards={cards} />
    </div>
  </main><SiteFooter /></>;
}
