import { getRewardCards } from "@/lib/rewards/catalog";
import RewardCoverage from "../RewardCoverage";
import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import Fee from "./Fee";
import s from "../tools.module.css";

const title = "Credit Card Annual Fee Calculator Canada | ClearFin";
const description = "Compare a credit card with an annual fee against a no-fee card. Estimate annual cash back, break-even spending and the effect of monthly caps.";
const url = "https://www.clearfin.ca/tools/annual-fee-calculator";
export const metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };

export const revalidate = 300;

export default async function AnnualFee() {
  const cards = (await getRewardCards()).filter(card => card.reward === "cash");
  return <><Nav /><main className={s.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url,
      applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "en-CA",
      offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" }
    }) }} />
    <Link href="/tools" className={s.label}>← All tools</Link>
    <h1>Credit card annual fee calculator</h1>
    <p>Does the extra cash back cover the fee? Compare the same purchases on two cards over a year.</p>
    <Fee cards={cards} />
    <div className={s.notes}>
      <h2>When does a $120 fee pay off?</h2>
      <p>With 4% cash back versus 2% on a free card, you earn an extra $2 per $100. At $500 a month, that adds up to $120 a year. Both cards tie. At $600 a month, the paid card leads by $24 if neither rate is capped.</p>
      <details><summary>How does a monthly cap change the result?</summary>
        <p>Choose Custom rates and try the uneven example. Six $200 months and six $800 months still total $6,000. If 4% drops to 1% after $500 each month, $1,800 earns the lower rate. That costs $54 in rewards. See our <Link href="/best-grocery-credit-cards-canada#grocery-study">grocery spending study</Link>.</p></details>
      <details><summary>How are the estimates calculated?</summary>
        <p>In custom mode, for each of 12 cycles we apply the paid card’s rate up to the cap and its second rate above it. We subtract the annual fee once. The free card earns one flat rate. Without a cap, divide the fee by the extra rate as a decimal and then by 12 to find monthly break-even spending.</p>
        <p>These illustrative CAD estimates assume eligible purchases and payment in full. They exclude welcome bonuses, interest, fee rebates, other spending and benefits. Check the issuer’s categories and reset dates. Custom rates support monthly caps. Named cards use their monthly or annual limits and assume no other spending has used those limits.</p></details>
      <p>Explore <Link href="/best-cashback-credit-cards-canada">cash back cards</Link> or <Link href="/blog/is-credit-card-annual-fee-worth-it-canada">read the annual fee guide</Link>.</p>
      <RewardCoverage cards={cards} />
    </div>
  </main><SiteFooter /></>;
}
