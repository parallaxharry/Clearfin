import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import Finder from "./Finder";
import s from "../tools.module.css";

const title = "Grocery Store Credit Card Finder Canada | ClearFin";
const description = "Compare grocery rewards at Costco, Walmart, Superstore, Sobeys and more. Estimate annual cash back or points value after spending caps and fees.";
const url = "https://www.clearfin.ca/tools/grocery-card-finder";
export const metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };

export default function GroceryPage() {
  return <><Nav /><main className={s.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url,
      applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "en-CA",
      offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }
    }) }} />
    <Link href="/tools" className={s.label}>← All tools</Link>
    <h1>Grocery store card finder</h1>
    <p>Compare up to five Canadian Mastercards for in-store shopping. Choose your stores and edit the sample amounts.</p>
    <Finder />
    <div className={s.notes}>
      <h2>Does every grocery run earn a grocery bonus?</h2>
      <p>No. The checkout’s merchant category matters. A $500 monthly shop at a qualifying supermarket earns an estimated $180 a year on the BMO CashBack Mastercard. At a Costco warehouse the same spending earns $30 at the base rate.</p>
      <details><summary>Which stores count as grocery?</summary>
        <p>We treat Costco warehouses as general spending. Walmart starts at the base rate because coding varies. Some Supercentres qualify on Mastercard. Check a posted purchase with your issuer before switching on the grocery rate. We assume the other supermarkets qualify. Only choose Other supermarket for a grocery-coded merchant outside the PC partner network.</p>
        <p>We assume participating Superstore and No Frills locations earn PC partner rates. Online orders, delivery apps, gas stations and pharmacies can code differently. For online or fuel spending, use the <Link href="/tools/costco-rewards-calculator">Costco calculator</Link>.</p></details>
      <details><summary>How are spending caps and fees applied?</summary>
        <p>We use 12 identical monthly statements in Canadian dollars. Each BMO card has one $500 grocery limit per cycle across all your stores. We apply the base rate above that limit. We deduct the full regular annual fee once. The Costco card appears only with warehouse spending and assumes an existing membership.</p>
        <p>PC Optimum points are valued at $10 per 10,000 points redeemed for eligible purchases. The estimate includes unredeemed fractions of that threshold. We exclude membership rewards, interest, welcome bonuses, fee waivers and other spending. Ties show lower fees first.</p></details>
      <details><summary>Card terms and eligibility</summary>
        <p>Rankings compare this shortlist only. We assume eligible purchases and payment in full. World Elite cards may have income requirements. Verify merchant acceptance, eligibility and rates with the issuer.</p>
        <p><a href="https://www.bmo.com/popups/main/personal/credit-cards/terms-and-conditions-en/">BMO CashBack terms</a> · <a href="https://www.bmo.com/en-ca/main/personal/credit-cards/bmo-cashback-world-elite-mastercard/">BMO World Elite</a> · <a href="https://www.tangerine.ca/en/personal/spend/credit-cards/cash-back">Tangerine</a> · <a href="https://www.pcfinancial.ca/en/credit-cards/world-elite/">PC Financial</a> · <a href="https://www.cibc.com/en/personal-banking/credit-cards/rewards-and-points/calculator.html">CIBC</a></p></details>
      <p>See our <Link href="/best-grocery-credit-cards-canada#grocery-study">grocery spending study</Link> or <Link href="/tools/two-card-calculator">compare two cards together</Link>.</p>
    </div>
  </main><SiteFooter /></>;
}
