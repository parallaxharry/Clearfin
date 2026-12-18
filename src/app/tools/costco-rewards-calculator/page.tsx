import { getRewardCards } from "@/lib/rewards/catalog";
import RewardCoverage from "../RewardCoverage";
import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import Costco from "./Costco";
import s from "../tools.module.css";

const title = "Costco Rewards Calculator Canada | CIBC Costco Mastercard";
const description = "Estimate CIBC Costco Mastercard cash back on warehouse, Costco.ca and Costco Gas purchases. Choose another card or enter your own rate to compare annual rewards.";
const url = "https://www.clearfin.ca/tools/costco-rewards-calculator";
export const metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };

export const revalidate = 300;

export default async function CostcoPage() {
  const cards = await getRewardCards();
  return <><Nav /><main className={s.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url,
      applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "en-CA",
      offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }
    }) }} />
    <Link href="/tools" className={s.label}>← All tools</Link>
    <h1>Costco rewards calculator</h1>
    <p>Estimate your CIBC Costco Mastercard cash back in Canada and compare it with the card you already have, or with a flat-rate card.</p>
    {cards.some(c => c.id === "cibc-costco") ? <Costco cards={cards} /> : <p>The Costco card comparison is currently unavailable.</p>}
    <div className={s.notes}>
      <h2>How much does $500 a month at Costco earn?</h2>
      <p>At a Canadian warehouse, $500 a month earns $60 a year at 1%. The same spending at Costco.ca earns $120 at 2%. A flat 1.5% card would earn $90 in either example if accepted and eligible.</p>
      <details><summary>When does CIBC Costco beat a flat 1.5% card?</summary>
        <p>With the sample monthly budget, $500 in the warehouse earns $60 a year, $100 online earns $24 and $150 at Costco Gas earns $54. That adds up to $138. An eligible no-fee card paying 1.5% on all $9,000 would earn $135.</p>
        <p>Move the $100 online budget to the warehouse and CIBC drops to $126. The flat-rate example stays at $135. Both examples assume the full fuel limit is available. <Link href="/blog/best-credit-card-for-costco-canada">Compare ways to pay at Costco Canada</Link>.</p>
      </details>
      <details><summary>How do the annual limits work?</summary>
        <p>Warehouse purchases earn 1%. Costco.ca purchases earn 2% on the first $8,000 per calendar year and 1% after that. Canadian Costco Gas earns 3% within a shared $5,000 annual limit, then 1%.</p>
        <p>Eligible non-Costco gas and EV charging also use that $5,000 limit. Enter only the amount that takes up the limit before your Costco fuel purchases. If transactions alternate, the order can change your actual rewards. We exclude rewards on non-Costco purchases from both totals.</p></details>
      <details><summary>Does this include the Executive membership reward?</summary>
        <p>No. This compares card rewards only. It excludes membership rewards and fees, promotional offers, interest and other purchases. Use eligible spending after returns. Estimates assume 12 months at your monthly average with the selected card’s earning rules. The custom flat rate has no cap. The full comparison card fee is deducted once.</p></details>
      <p>Check <a href="https://www.cibc.com/en/personal-banking/credit-cards/rewards-and-points/calculator.html">CIBC’s rewards terms</a> or read our <Link href="/blog/best-credit-card-for-costco-canada">Canadian Costco shopping guide</Link>. Figures are estimates in Canadian dollars.</p>
      <RewardCoverage cards={cards} />
    </div>
  </main><SiteFooter /></>;
}
