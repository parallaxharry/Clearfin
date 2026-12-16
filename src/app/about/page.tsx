import type { Metadata } from "next";
import Link from "next/link";
import InfoPageLayout from "@/components/InfoPageLayout";
import { getCatalogOrderedCards } from "@/lib/cardDetail";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About | ClearFin",
  description:
    "ClearFin is a Canadian credit card comparison platform built in Calgary. Meet the team and learn how our independent card comparisons work.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About | ClearFin",
    description:
      "ClearFin is a Canadian credit card comparison platform built in Calgary. Meet the team and learn how our independent card comparisons work.",
    type: "website",
    locale: "en_CA",
    url: "https://www.clearfin.ca/about",
    siteName: "ClearFin",
  },
};

const team = [
  {
    name: "Simran Jhangria",
    title: "Founder & CEO",
    initials: "SJ",
  },
  {
    name: "Jainam Shah",
    title: "Founder & Chief Marketing Officer (CMO)",
    initials: "JS",
  },
  {
    name: "Kashyap Badiani",
    title: "Founder & CFO",
    initials: "KB",
  },
];

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: "https://www.clearfin.ca/about",
  mainEntity: {
    "@id": "https://www.clearfin.ca/#organization",
    "@type": "Organization",
    name: "ClearFin",
    alternateName: "ClearFin Digital Inc.",
    url: "https://www.clearfin.ca",
    foundingLocation: {
      "@type": "Place",
      name: "Calgary, Alberta, Canada",
    },
    description:
      "ClearFin is a Canadian credit card comparison platform that helps people compare cards using their spending, fees, reward rates, and eligibility profile.",
    founder: team.map((m) => ({
      "@type": "Person",
      name: m.name,
      jobTitle: m.title,
    })),
  },
};

export default async function AboutPage() {
  const cards = await getCatalogOrderedCards();
  const cardCount = cards.length;
  const issuerCount = new Set(cards.map((card) => card.issuer).filter(Boolean)).size;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <InfoPageLayout
        eyebrow="About"
        title="Built for"
        accent="real life."
        description="We are Canadians who ran into the same credit-card decisions everyone else does — and wanted a clearer way to compare them."
        meta="Founded 2026 · Calgary, Alberta"
      >
        <section className="info-section">
          <h2>Why we built this</h2>
          <p>
            Credit card rewards are useful only when people can understand them. Earn
            rates change by merchant category, annual fees can erase part of the return,
            and the strongest card for one household can be a poor fit for another.
          </p>
          <p>
            We built ClearFin to make those trade-offs easier to see. Instead of starting
            with a headline welcome offer or one advertised multiplier, ClearFin starts
            with how you actually spend and estimates the annual value after card fees.
          </p>
          <p>
            The goal is simple: make the assumptions visible, keep the underlying card
            information traceable, and give Canadians a clearer starting point before
            they apply.
          </p>
        </section>

        <section className="info-section">
          <h2>What is available today</h2>
          <p>
            ClearFin Web is available now. The calculator and side-by-side comparison
            tools are free to use and cover {cardCount} active Canadian credit cards across {issuerCount}
            {" "}issuers. No signup or card number is required to run a comparison.
          </p>
          <p>
            We are also developing the ClearFin mobile app, with features planned around
            card organization, reward guidance, bill reminders, and easier day-to-day
            card decisions. The mobile product is separate from the tools already live on
            this website.
          </p>
        </section>

        <section className="info-section" id="editorial" style={{ scrollMarginTop: 110 }}>
          <h2>How ClearFin compares cards</h2>
          <p>
            Our <Link href="/best-grocery-credit-cards-canada#grocery-study">Canadian grocery rewards study</Link> shows how we test a spending assumption.
            We held annual spending at $6,000 and changed the amount on each statement. The study links to issuer terms and includes
            a downloadable table of spending, gross rewards, fees and net rewards so readers can check the calculations.
            The examples use hypothetical budgets and contain no customer transactions.
          </p>
          <p>
            ClearFin Digital Inc. publishes the reviews and guides on this site. Articles
            credited to the ClearFin Team or ClearFin Editorial Team are published collectively.
            Our comparisons are educational. The issuer makes the application decision.
          </p>
          <p>
            We estimate annual rewards using spending by category, the card’s earning
            rates and an estimated redemption value for points. We subtract the annual
            fee. For example, $12,000 in eligible purchases at 2% earns $240. After a
            $120 annual fee, that leaves $120 before interest or other charges.
            Spending caps, merchant classifications and redemption choices can change
            your result. Check whether a first-year offer applies again at renewal.
          </p>
          <p>
            We use issuer information, product pages, benefit guides, insurance
            certificates, and other primary sources where available. Card terms can
            change, so detail pages show source and review information when we have it,
            and we encourage users to confirm current issuer terms before applying.
          </p>
          <p>
            To report an error, include the page link, the detail in question and an issuer source if available. Email us at{" "}
            <a href="mailto:info@clearfin.ca">info@clearfin.ca</a>. Corrections are part of
            maintaining the catalogue, not an afterthought.
          </p>
        </section>

        <section className="info-section">
          <h2>The team</h2>
          <div className="about-team">
            {team.map((member) => (
              <div className="about-card" key={member.name}>
                <div className="about-initials">{member.initials}</div>
                <div className="about-card-name">{member.name}</div>
                <div className="about-card-title">{member.title}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="info-section">
          <h2>Independence and how we make money</h2>
          <p>
            ClearFin is not a bank, credit card issuer, or payment network. Comparisons
            use publicly available card terms and ClearFin&apos;s calculation methodology.
          </p>
          <p>
            Some &ldquo;Apply&rdquo; links are affiliate links. ClearFin may earn a
            commission if you are approved for a card through one, at no extra cost to
            you. Affiliate compensation does not change a card&apos;s calculated value or
            its position in calculator results. The homepage Featured carousel is a
            separate commercial selection: affiliate compensation can influence
            which cards appear and their order. Read the full <Link href="/disclosures">site disclosures</Link>.
          </p>
        </section>

        <section className="info-section">
          <h2>Contact</h2>
          <p>
            Questions, corrections, or feedback — reach us at{" "}
            <a href="mailto:info@clearfin.ca">info@clearfin.ca</a>.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
