import SeoLayout from "@/components/SeoLayout";
import SeoCardImage from "@/components/SeoCardImage";
import SeoCardActions from "@/components/SeoCardActions";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import Link from "next/link";
import type { Metadata } from "next";

// ISR: Supabase card_catalog edits (e.g. affiliate apply links) go live within ~5 min.
export const revalidate = 300;

const description = "Compare three Canadian student credit card offers and two regular no-fee alternatives. Check income rules and see what $250 in groceries earns each month.";
const title = "Best Student Credit Cards in Canada | 5 No-Fee Options";
const url = "https://www.clearfin.ca/best-student-credit-cards-canada";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "article", locale: "en_CA", siteName: "ClearFin" },
};

const cards = [
  {
    "name": "BMO CashBack Mastercard",
    "issuer": "BMO",
    "detail": "3% on the first $500 of eligible groceries per billing cycle. At $250 per cycle, that’s $7.50 in cash back.",
    "fit": "Student offer for grocery shoppers",
    "url": "https://www.bmo.com/en-ca/main/personal/credit-cards/students/",
    "rate": "3% on eligible groceries",
    "check": "Check the $500 billing-cycle cap."
  },
  {
    "name": "Tangerine Money-Back Credit Card",
    "issuer": "Tangerine",
    "detail": "Choose two 2% categories, or three with qualifying rewards deposits to a Tangerine Savings Account. Other eligible purchases earn 0.5%.",
    "fit": "Regular card with a $12,000 gross annual income minimum",
    "url": "https://www.tangerine.ca/en/personal/spend/credit-cards/money-back-credit-card",
    "rate": "2% in selected categories",
    "check": "Check income and category choices."
  },
  {
    "name": "CIBC Dividend Visa Card for Students",
    "issuer": "CIBC",
    "detail": "Earn 2% on eligible groceries and 1% on eligible dining and transportation. Check category limits before estimating a full year.",
    "fit": "Student option for groceries and commuting",
    "url": "https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/dividend-visa-for-students.html",
    "rate": "2% on eligible groceries",
    "check": "Check how your transit purchases are coded."
  },
  {
    "name": "Scotiabank Scene+ Visa Card",
    "issuer": "Scotiabank",
    "detail": "The student offer earns two Scene+ points per dollar at participating grocers including Sobeys and Safeway. Check your usual store before choosing points.",
    "fit": "Student offer for Scene+ collectors",
    "url": "https://www.scotiabank.com/ca/en/personal/credit-cards/visa/scene-student-card.html",
    "rate": "2 points per $1 at select grocers",
    "check": "Check where you will redeem points."
  },
  {
    "name": "RBC Cash Back Mastercard",
    "issuer": "RBC",
    "detail": "Earn 2% on up to $6,000 in eligible grocery purchases per year. Spending can vary from month to month within that annual limit.",
    "fit": "Regular card with an annual grocery limit",
    "url": "https://www.rbcroyalbank.com/credit-cards/_assets-custom/includes/pop-up/terms-and-condition/cashback_mc.html",
    "rate": "2% on eligible groceries",
    "check": "Check the $6,000 annual cap."
  }
];

export default function BestStudentCreditCardsCanada() {
  return (
    <SeoLayout
      title="Best Student Credit Cards in Canada for 2026"
      subtitle="Compare student credit cards by annual fee, everyday rewards and eligibility. No annual fee does not mean no interest or other charges."
      breadcrumb={[
        { label: "Home", href: "/" },
        { label: "Credit Cards", href: "/credit-cards" },
        { label: "Best for Students", href: "/best-student-credit-cards-canada" },
      ]}
      lastUpdated="December 15, 2026"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article", headline: title, description,
        mainEntityOfPage: url, dateModified: "2026-12-15",
        author: { "@type": "Organization", name: "ClearFin" },
      }) }} />
      <AffiliateDisclosure rebates />
      <h2>Which student credit card should I start with?</h2>
      <p>
        If groceries take up most of your budget, compare BMO CashBack with CIBC Dividend Visa for Students.
        If you commute and eat out, include transit and dining in the comparison. For students who shop at
        Sobeys or Safeway, check what you could redeem with Scene+.
      </p>
      <p>
        We compared ongoing rewards on eligible purchases, annual fees and application requirements, excluding welcome bonuses.
        BMO, CIBC and Scotiabank have student offers. Tangerine and RBC are regular
        {" "}<Link href="/best-no-fee-credit-cards-canada">no-annual-fee alternatives</Link> with their own requirements.
        Check the issuer’s student offer and proof of enrolment requirements before applying.
      </p>
      <h2>What does $250 in groceries earn a student?</h2>
      <p>
        At a qualifying grocery store, $250 per billing cycle earns $7.50 at BMO’s 3% rate or $5 at CIBC’s 2% rate.
        Over 12 cycles, that’s $90 versus $60, assuming you stay within the caps and pay in full.
        If your meal plan is billed by the university, check its merchant category before counting on grocery rewards.
      </p>
      <h2>Five cards to compare</h2>
      <div className="seo-card-grid">
        {cards.map((card, index) => (
          <div className="seo-card-box" key={card.name}>
            <div className="seo-card-box-rank">{index + 1}</div>
            <SeoCardImage name={card.name} />
            <div className="seo-card-box-name">{card.name}</div>
            <div className="seo-card-box-issuer">{card.issuer}</div>
            <div className="seo-card-box-detail">{card.detail}</div>
            <div className="seo-card-box-highlight">{card.fit}</div>
            <SeoCardActions name={card.name} />
          </div>
        ))}
      </div>
      <h2>Student offers and regular cards compared</h2>
      <p>Follow each card name to check current issuer terms. All five have a $0 annual fee.</p>
      <div className="seo-table-wrap">
        <table className="seo-table">
          <thead><tr><th>Card and terms</th><th>Ongoing rewards</th><th>Before applying</th></tr></thead>
          <tbody>{cards.map(card => (
            <tr key={card.name}><td><a href={card.url}>{card.name}</a></td><td>{card.rate}</td><td>{card.check}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <h2>Can I get a student credit card without a job?</h2>
      <p>
        Requirements vary. Look for a student application that accepts your enrolment status and check which sources of income you can report.
        For example, the regular Tangerine card requires $12,000 in gross annual income.
        International students should confirm which study permits, identification and enrolment documents the issuer accepts.
      </p>
      <h2>How can I build credit with my first card?</h2>
      <p>
        Pay on time and aim to pay the full statement balance by the due date. Carrying a balance costs interest and is unnecessary for building credit.
        The <a href="https://www.canada.ca/en/financial-consumer-agency/services/credit-reports-score/improve-credit-score.html">Financial Consumer Agency of Canada</a> suggests
        using less than 30% of available credit. With a $1,000 limit, that means keeping the amount used below $300.
      </p>
      <h2>What happens after graduation?</h2>
      <p>
        Ask whether your card changes automatically, what the annual fee will be and whether you can switch while keeping the account history.
        Compare the new terms with a <Link href="/best-cashback-credit-cards-canada">cash back card</Link> using your expected spending after graduation.
      </p>

      {/* ── Related Guides ── */}
      <div className="seo-related">
        <h3>Related Guides</h3>
        <div className="seo-related-grid">
          <Link
            href="/credit-card-rewards-canada-guide"
            className="seo-related-link"
          >
            How Credit Card Rewards Work in Canada
            <span>Points, miles, cashback — understand what your rewards are actually worth.</span>
          </Link>
          <Link href="/credit-card-calculator-canada" className="seo-related-link">
            ClearFin Card Calculator
            <span>Match your real spending to the card that rewards you most.</span>
          </Link>
        </div>
      </div>
    </SeoLayout>
  );
}
