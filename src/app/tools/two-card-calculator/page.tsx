import { getRewardCards } from "@/lib/rewards/catalog";
import RewardCoverage from "../RewardCoverage";
import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import Pair from "./Pair";
import s from "../tools.module.css";

const title = "Best Two-Card Combination Calculator Canada | ClearFin";
const description = "Compare Canadian rewards card pairs against one card using monthly spending, category limits and annual fees. See which card to use for each purchase.";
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
    <p>Is a second card worth carrying? We compare eligible pairs of reviewed cards, using your monthly budget.</p>
    <Pair cards={cards} />
    <div className={s.notes} style={{marginTop:20}}>
      <h2>How we choose the best combination</h2>
      <p>We assign each dollar once, starting with the highest available rate, and subtract each card’s regular fee. We compare the winning pair with the best single card. If you choose a card to keep, we compare adding a second card with using your selected card alone.</p>
      <details><summary>How do we handle card families and rewards?</summary>
        <p>We compare one tier per Rogers Red, PC Financial or Tangerine card family in each pair. We use standard Canadian rates without a linked Rogers service and two selected Tangerine categories. We exclude Simplii in Quebec and require a Costco membership for CIBC Costco.</p>
        <p>PC cards earn their base rate here. Travel is general spending without airline or booking portal bonuses. Try the <Link href="/tools/grocery-card-finder">grocery store finder</Link> for partner stores. We value 10,000 PC Optimum points at $10 in store and 1,000 Amex Green points at $10 toward eligible purchases.</p>
      </details>
      <details><summary>When might my actual rewards differ?</summary>
        <p>These estimates use 12 equal statement cycles in CAD, full payment each month, unused limits at the start of the year and eligible Canadian merchants that accept the chosen cards. Enter only purchases earning base rates under Other. Keep drugstore spending outside this estimate. Uneven spending, merchant coding, transaction sizes and rounding can change rewards.</p>
        <p>We exclude birthday bonuses, travel credits, welcome offers, fee waivers and insurance. The shortlist does not check your eligibility or cover the entire market. Verify terms with the issuer before applying.</p></details>
      <p>For a wider selection, try the <Link href="/credit-card-calculator-canada">rewards calculator</Link>. Shopping at a warehouse? Use the <Link href="/tools/costco-rewards-calculator">Costco calculator</Link>.</p>
      <RewardCoverage cards={cards} />
    </div>
  </main><SiteFooter /></>;
}
