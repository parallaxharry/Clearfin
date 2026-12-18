import Nav from "@/components/Nav";
import Link from "next/link";
import PageEffects from "@/components/PageEffects";
import InteractiveTool from "@/components/InteractiveTool";
import CompareSection from "@/components/CompareSection";
import TopPicks from "@/components/TopPicks";
import WaitlistForm from "@/components/WaitlistForm";
import { SpendProvider } from "@/context/SpendContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getScoringCatalog } from "@/lib/scoringCatalog";
import { getCatalogOrderedCards } from "@/lib/cardDetail";
import HeroCardCarousel from "@/components/HeroCardCarousel";
import HeroChatBar from "@/components/HeroChatBar";
import ClearFinWordmark from "@/components/ClearFinWordmark";
import InstitutionMarquee from "@/components/InstitutionMarquee";
import SiteFooter from "@/components/SiteFooter";

// Bing Webmaster Tools checks this public tag to maintain site verification.
export const metadata = {
  verification: { other: { "msvalidate.01": "019C8FEF292A4B477800DA88BDDAA203" } },
};

// ISR: home-page card display refreshes from Supabase card_catalog every ~5 min.
export const revalidate = 300;

function buildSoftwareApplicationSchema(cardCount: number) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ClearFin Credit Card Calculator",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: "https://www.clearfin.ca/credit-card-calculator-canada",
    description:
      `Compare ${cardCount} active Canadian credit cards based on your actual monthly spending. Find which card earns you the most cashback and rewards across dining, groceries, gas, travel, and other spend.`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "CAD",
    },
    creator: {
      "@type": "Organization",
      name: "ClearFin",
      url: "https://www.clearfin.ca",
    },
  };
}

function buildHowToSchema(cardCount: number) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to find your best Canadian credit card with ClearFin",
    description:
      "Answer 7 quick questions about your spending plus personal and household income. ClearFin estimates annual reward value and matches issuer-published income requirements where available.",
    totalTime: "PT1M",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Open the ClearFin calculator",
        text: "Click 'Open the Calculator' or 'Start in 30 seconds' on the ClearFin homepage.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Enter your monthly dining spend",
        text: "Enter how much you spend each month on restaurants, cafes, takeout, and food delivery.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Enter your monthly grocery budget",
        text: "Enter your monthly spend at supermarkets, Costco, and grocery stores.",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Enter your monthly gas spend",
        text: "Enter your monthly fuel costs including petrol, diesel, and EV charging.",
      },
      {
        "@type": "HowToStep",
        position: 5,
        name: "Enter your monthly travel spend",
        text: "Enter your average monthly travel budget including flights, hotels, and car rentals.",
      },
      {
        "@type": "HowToStep",
        position: 6,
        name: "Enter your remaining monthly spend",
        text: "Enter everything else: shopping, utilities, subscriptions, and services.",
      },
      {
        "@type": "HowToStep",
        position: 7,
        name: "Review your personalized card recommendations",
        text: `ClearFin calculates your estimated annual earnings across ${cardCount} active Canadian cards and ranks them by net value for your specific spending profile.`,
      },
    ],
  };
}

export default async function HomePage() {
  const [catalog, cards] = await Promise.all([
    getScoringCatalog(),
    getCatalogOrderedCards(),
  ]);
  const cardCount = cards.length;
  const issuerCount = new Set(cards.map((card) => card.issuer).filter(Boolean)).size;
  const softwareApplicationSchema = buildSoftwareApplicationSchema(cardCount);
  const howToSchema = buildHowToSchema(cardCount);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      {/* ── Global overlays ── */}
      <PageEffects />
      <Nav />

      {/* ══════════════════════════════════════
          01 HERO
      ══════════════════════════════════════ */}
      <section id="hero">
        <div className="hero-wrap">
          <div className="hero-text">
            <h1 className="hero-headline reveal">
              Find the credit card that rewards how you <span className="ital">actually spend.</span>
            </h1>
            <p className="hero-sub reveal">
              Compare Canadian credit cards using your real monthly spending. ClearFin does
              the math across fees, reward rates, and issuer-published income requirements.
            </p>
            <div className="hero-cta-row reveal">
              <Link href="/credit-card-calculator-canada" className="btn-primary">
                <span>Find my best card</span>
                <span className="btn-arrow">→</span>
              </Link>
              <HeroChatBar />
            </div>
            <div className="hero-microcopy reveal">
              Free to use <span /> No signup required <span /> About 30 seconds
            </div>
          </div>

          <div className="hero-product reveal">
            <HeroCardCarousel />
          </div>
        </div>
        <div className="home-proof" role="region" aria-label="ClearFin coverage">
          <div className="home-proof-item"><strong>{cardCount}</strong><span>Canadian cards compared</span></div>
          <div className="home-proof-item"><strong>{issuerCount}</strong><span>Issuers covered</span></div>
          <div className="home-proof-item"><strong>Independent</strong><span>Recommendations built around your spending</span></div>
        </div>
      </section>

      <SpendProvider>
        <CatalogProvider map={catalog}>
          {/* ══════════════════════════════════════
              02 INTERACTIVE TOOL
          ══════════════════════════════════════ */}
          <InteractiveTool />

          {/* ══════════════════════════════════════
              03 TOP PICKS BY CATEGORY
          ══════════════════════════════════════ */}
          <TopPicks />

          {/* ══════════════════════════════════════
              04 COMPARE CARDS
          ══════════════════════════════════════ */}
          <CompareSection />
        </CatalogProvider>
      </SpendProvider>

      {/* ══════════════════════════════════════
          05 APP PREVIEW + CLEARSAVE
      ══════════════════════════════════════ */}
      <section className="feat" id="feat-app">
        <div className="section-num">05 / Coming Soon</div>
        <div className="feat-wrap">
          <div className="feat-text">
            <div className="feat-eyebrow">ClearFin mobile · Private preview</div>
            <h2 className="feat-title">
              Know the best card<br />
              <span className="ital">before you tap.</span>
            </h2>
            <p className="feat-body">
              One private view of your cards, rewards, bills, and everyday opportunities—built
              to help you make a better decision before and after every purchase.
            </p>
            <div className="feat-list">
              <div className="feat-list-item"><span>01</span><div><strong>Best-card guidance</strong><small>Know which card could earn more at the merchant you&apos;re visiting.</small></div></div>
              <div className="feat-list-item"><span>02</span><div><strong>Reward tracking</strong><small>See estimated earnings across every card in one place.</small></div></div>
              <div className="feat-list-item"><span>03</span><div><strong>Quiet reminders</strong><small>Stay ahead of bills, subscriptions, and utilization without the noise.</small></div></div>
            </div>
            <Link href="/early-access" className="btn-primary feat-cta">
              <span>Request early access</span>
              <span className="btn-arrow">→</span>
            </Link>
            <div className="feat-trust"><span>No card numbers</span><span>Read-only by design</span><span>Canada first</span></div>
          </div>
          <div className="feat-visual">
            <div className="app-preview-frame">
              <div className="app-preview-screen">
                <div className="app-preview-header">
                  <span className="app-preview-brand"><ClearFinWordmark /></span>
                  <span className="app-preview-tag">PRIVATE BETA</span>
                </div>
                <div className="app-preview-welcome"><span>Good morning</span><strong>Your wallet is working smarter.</strong></div>
                <div className="app-reward-total">
                  <span>Estimated rewards this year</span>
                  <strong>$1,284</strong>
                  <small>+$218 optimized with ClearFin</small>
                  <div className="app-reward-line"><i /><i /><i /><i /><i /><i /></div>
                </div>
                <div className="app-smart-label"><span>SMART GUIDANCE</span><small>Now</small></div>
                <div className="app-preview-rec">
                  <div className="app-rec-mark">6×</div>
                  <div>
                    <div className="app-preview-rec-label">Shopping at Sobeys?</div>
                    <div className="app-preview-rec-card">Use Scotia Gold Amex</div>
                    <div className="app-preview-rec-earn">Estimated +$3.40 more on this purchase</div>
                  </div>
                </div>
                <div className="app-preview-grid">
                  <div><span>Next payment</span><strong>$842</strong><small>Amex · in 6 days</small></div>
                  <div><span>Utilization</span><strong>18%</strong><small>Healthy range</small></div>
                </div>
                <div className="clearsave-badge">
                  <span className="clearsave-icon">✓</span>
                  <div>
                    <div className="clearsave-title">You&apos;re all caught up</div>
                    <div className="clearsave-desc">No payments or subscriptions need attention.</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="app-float-card app-float-one"><span>Cards tracked</span><strong>3</strong><small>One clear view</small></div>
            <div className="app-float-card app-float-two"><span>This month</span><strong>+$46</strong><small>estimated extra rewards</small></div>
          </div>
        </div>
        <div className="section-divider-bottom" />
      </section>

      {/* ══════════════════════════════════════
          06 WAITLIST
      ══════════════════════════════════════ */}
      <section id="waitlist">
        <div className="wait-wrap">
          <h2 className="wait-title">
            Stop leaving<br />
            rewards on the <span className="ital">table.</span>
          </h2>
          <p className="wait-sub">
            Join the waitlist. Early access drops in waves — Calgary first, then nationally.
            No spam. Just one email when it&apos;s your turn.
          </p>
          <WaitlistForm />
          <div className="wait-foot">No credit card required · Built in 🇨🇦</div>
        </div>
      </section>

      <InstitutionMarquee />

      {/* ── FOOTER ── */}
      <SiteFooter />
    </>
  );
}
