import editorial from "./ReviewSections.module.css";
import styles from "./AvionComparison.module.css";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { reviewAnswers } from "@/lib/cardReviewAnswers";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCard, getAllCardIds, type WelcomeBonus } from "@/lib/cardDetail";
import TrackedApplyLink from "@/components/TrackedApplyLink";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import FinlyRebateBadge from "@/components/FinlyRebateBadge";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import { getFinlyRebate } from "@/lib/finlyRebates";
import FinlyEmbed from "@/components/FinlyEmbed"; // FinlyWealth embeds experiment
import { FINLY_EMBED_BY_CARD } from "@/lib/finlyEmbeds"; // FinlyWealth embeds experiment
import { offerExpiryStatus } from "@/lib/offerExpiry";
import { CARDS } from "@/lib/cards";
import EqualColumns from "@/components/EqualColumns";
import { displayCaps } from "@/lib/earnCaps";
import BenefitShowcase from "@/components/BenefitShowcase";
import { getCoverageByCardId } from "@/lib/coverageFiles";
import { insuranceItemsFromCoverage } from "@/lib/coverageModel";
import { getBenefitShowcase, getCoverageShowcase } from "@/lib/benefitShowcase";
import { autoBenefitShowcase, autoCoverageShowcase } from "@/lib/autoShowcase";

const reviewPairs: Partial<Record<string, { other: string; label: string }>> = {
  triangle: { other: "triangle-world-elite", label: "Compare with Triangle World Elite" },
  "triangle-world-elite": { other: "triangle", label: "Compare with the standard Triangle Mastercard" },
  "pc-world-elite": { other: "pc-insiders", label: "Compare with PC Insiders World Elite" },
  "pc-insiders": { other: "pc-world-elite", label: "Compare with PC World Elite" },
};

// FinlyWealth agreement §17(a): never show an exact interest rate — say low or high.
const LOW_INTEREST_MAX = 15;
function interestBand(apr: number | null): string {
  if (apr === null) return "Confirm";
  return apr < LOW_INTEREST_MAX ? "Low interest" : "High interest";
}
const RATE_NOTE = "Confirm the current rate with the issuer";

// ISR: Supabase card_catalog edits go live within ~5 min, no redeploy needed.
export const revalidate = 300;
// Cards added to card_catalog after build render on first visit, then cache.
export const dynamicParams = true;

export async function generateStaticParams() {
  const ids = await getAllCardIds();
  return ids.map((id) => ({ id }));
}

function cardSeoTitle(name: string): string {
  const reviewTitle = `${name} Review 2026 | ClearFin`;
  return reviewTitle.length <= 60 ? reviewTitle : `${name} | ClearFin`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) return { title: "Card not found | ClearFin" };

  const feeText = card.annualFee > 0 ? `$${card.annualFee}/year` : "no annual fee";
  const review = reviewAnswers[card.id];
  const title = review?.title ?? cardSeoTitle(card.name);
  const description = review?.description ?? `Review ${card.name}: ${feeText}, reward rates, welcome offer and key benefits. See whether it fits your spending on ClearFin.`;

  return {
    title,
    description,
    alternates: { canonical: `/credit-cards/${card.id}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `/credit-cards/${card.id}`,
      images: card.img ? [{ url: card.img, alt: card.name }] : undefined,
    },
  };
}

// ---------- formatting helpers ----------

const money = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
const feeMoney = (n: number) =>
  `$${n.toLocaleString("en-CA", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

const CAT = [
  { key: "dining", icon: "🍽️", label: "Dining" },
  { key: "grocery", icon: "🛒", label: "Groceries" },
  { key: "gas", icon: "⛽", label: "Gas" },
  { key: "travel", icon: "✈️", label: "Travel" },
  { key: "other", icon: "🛍️", label: "Everything else" },
] as const;

type CardPageIconName =
  | "gift"
  | "credit"
  | "transfer"
  | "plane"
  | "hotel"
  | "shopping"
  | "medical"
  | "clock"
  | "luggage"
  | "home"
  | "shield"
  | "car"
  | "phone"
  | "warranty"
  | "rewards"
  | "wallet"
  | "person"
  | "search"
  | "dining"
  | "streaming"
  | "gas";

const REDEMPTION_ICONS: CardPageIconName[] = ["credit", "transfer", "plane", "hotel", "plane", "gift"];
const INSURANCE_ICONS: CardPageIconName[] = ["medical", "clock", "luggage", "home", "luggage", "shield", "car", "phone", "shopping", "warranty"];
const REVIEW_ICONS: CardPageIconName[] = ["rewards", "wallet", "person", "search"];
const EARNING_ICONS: CardPageIconName[] = ["dining", "streaming", "gas", "shopping", "hotel"];

function earningIconFor(copy: string, index: number): CardPageIconName {
  const value = copy.toLowerCase();
  if (/hotel|accommodation|car rental/.test(value)) return "hotel";
  if (/flight|airline|travel|aeroplan|airport/.test(value)) return "plane";
  if (/restaurant|dining|food|grocery|groceries|café|coffee/.test(value)) return "dining";
  if (/stream|subscription|digital|gaming|entertainment/.test(value)) return "streaming";
  if (/gas|fuel|transit|rideshare|taxi|ev charging/.test(value)) return "gas";
  if (/cash back|purchase|everything|other|retail/.test(value)) return "shopping";
  return EARNING_ICONS[index % EARNING_ICONS.length];
}

function redemptionIconFor(copy: string, index: number): CardPageIconName {
  const value = copy.toLowerCase();
  if (/transfer|convert|partner program/.test(value)) return "transfer";
  if (/hotel|accommodation/.test(value)) return "hotel";
  if (/flight|airline|air canada|travel/.test(value)) return "plane";
  if (/gift|merchandise|amazon|retail/.test(value)) return "gift";
  if (/statement credit|cash back|bill|financial product/.test(value)) return "credit";
  return REDEMPTION_ICONS[index % REDEMPTION_ICONS.length];
}

function protectionIconFor(copy: string, index: number): CardPageIconName {
  const value = copy.toLowerCase();
  if (/medical|health/.test(value)) return "medical";
  if (/delay|interruption|cancellation/.test(value)) return "clock";
  if (/baggage|luggage|trip/.test(value)) return "luggage";
  if (/hotel|burglary|home/.test(value)) return "home";
  if (/rental|vehicle|car/.test(value)) return "car";
  if (/mobile|device|phone/.test(value)) return "phone";
  if (/warranty|assurance/.test(value)) return "warranty";
  if (/purchase|price protection/.test(value)) return "shopping";
  if (/accident|insurance|protection/.test(value)) return "shield";
  return INSURANCE_ICONS[index % INSURANCE_ICONS.length];
}

function benefitIconFor(copy: string, index: number): CardPageIconName {
  const value = copy.toLowerCase();
  if (/lounge|flight|airline|airport|travel/.test(value)) return "plane";
  if (/hotel|accommodation/.test(value)) return "hotel";
  if (/mobile|device|phone|app/.test(value)) return "phone";
  if (/fuel|gas|petro|ev charging/.test(value)) return "gas";
  if (/warranty/.test(value)) return "warranty";
  if (/insurance|protection|security/.test(value)) return "shield";
  if (/statement credit|cash back|rebate|no annual fee|supplementary|additional card/.test(value)) return "wallet";
  if (/offer|experience|ticket|event|concierge/.test(value)) return "gift";
  if (/purchase|shopping|retail/.test(value)) return "shopping";
  return REVIEW_ICONS[index % REVIEW_ICONS.length];
}

function rewardLabel(card: { name: string; description: string; rewardProgram: string | null; rewards: string[]; welcomeBonus: WelcomeBonus | null }): string | null {
  if (card.rewardProgram) return card.rewardProgram;
  const value = `${card.name} ${card.description} ${card.welcomeBonus?.headline ?? ""} ${card.rewards.join(" ")}`.toLowerCase();
  if (/no rewards?|does not (earn|offer) rewards?|without rewards?/.test(value)) return null;
  if (/membership rewards/.test(value)) return "Membership Rewards";
  if (/scene\+/.test(value)) return "Scene+";
  if (/aeroplan/.test(value)) return "Aeroplan";
  if (/avion/.test(value)) return "Avion Rewards";
  if (/bmo rewards/.test(value)) return "BMO Rewards";
  if (/pc optimum/.test(value)) return "PC Optimum";
  if (/cash.?back/.test(value)) return "Cash back";
  if (/points?|rewards?/.test(value)) return "Card rewards";
  return null;
}

const CARD_PAGE_ICON_ASSETS: Record<CardPageIconName, string> = {
  gift: "/icons/fluent-3d/gift.png",
  credit: "/icons/fluent-3d/credit.png",
  transfer: "/icons/fluent-3d/transfer.png",
  plane: "/icons/fluent-3d/plane.png",
  hotel: "/icons/fluent-3d/hotel.png",
  shopping: "/icons/fluent-3d/shopping.png",
  medical: "/icons/fluent-3d/medical.png",
  clock: "/icons/fluent-3d/clock.png",
  luggage: "/icons/fluent-3d/luggage.png",
  home: "/icons/fluent-3d/home.png",
  shield: "/icons/fluent-3d/shield.png",
  car: "/icons/fluent-3d/car.png",
  phone: "/icons/fluent-3d/phone.png",
  warranty: "/icons/fluent-3d/warranty.png",
  rewards: "/icons/fluent-3d/rewards.png",
  wallet: "/icons/fluent-3d/wallet.png",
  person: "/icons/fluent-3d/person.png",
  search: "/icons/fluent-3d/search.png",
  dining: "/icons/fluent-3d/dining.png",
  streaming: "/icons/fluent-3d/streaming.png",
  gas: "/icons/fluent-3d/gas.png",
};

function CardPageIcon({ name }: { name: CardPageIconName }) {
  return (
    <Image
      className="cardpg-3d-icon"
      src={CARD_PAGE_ICON_ASSETS[name]}
      alt=""
      width={48}
      height={48}
      aria-hidden="true"
    />
  );
}

// Pull a points figure out of a welcome headline, e.g. "Up to 150,000 Aeroplan points" → 150000.
function parsePoints(s?: string): number | null {
  if (!s) return null;
  const m = s.replace(/,/g, "").match(/(\d{4,})/);
  return m ? Number(m[1]) : null;
}

export default async function CardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) notFound();
  const review = reviewAnswers[card.id];
  const details = review?.details;
  const rewards = details?.rewards ?? card.rewards;
  const redemptions = details?.redemptions ?? card.redemptions;
  const existingOnly = card.id === "td-emerald";
  // Hand-written showcase (benefitShowcase.ts) when one exists, else the automatic one.
  const avionPremium = card.id === "rbc-avion-privilege";
  const isAvion = avionPremium || card.id === "rbc-avion";
  const avionOffer = isAvion && offerExpiryStatus("2027-02-24") === "current";
  const isPrivilege = card.id === "td-aeroplan-privilege";
  const isCostco = card.id === "cibc-costco";
  const pair = reviewPairs[card.id];
  const calculatorLink = isCostco
    ? { href: "/tools/costco-rewards-calculator", label: "Calculate Costco rewards" }
    : ["pc-world-elite", "pc-insiders", "pc-mastercard"].includes(card.id)
      ? { href: "/tools/grocery-card-finder", label: "Compare grocery stores" }
      : { href: "/credit-card-calculator-canada", label: "Calculate my rewards" };
  const capNote = details?.limits ?? card.earnCaps?.notes;
  const earnCaps = details?.limits ? [] : displayCaps(card.earnCaps?.reward_caps); // normalised; empty entries dropped
  const pagePhotos = new Set<string>(); // shared so no photo repeats between Benefits and Insurance
  const benefitShowcase =
    getBenefitShowcase(card.id, card.benefits) ??
    (card.benefits.length > 0 ? { groups: autoBenefitShowcase(card.benefits, card, pagePhotos), unplaced: [] } : null);
  // Cards with a verified coverage file (content/coverage) take their insurance
  // list from it, so this page and the coverage checker can't disagree.
  const coverageFile = getCoverageByCardId(card.id);
  const insurance = coverageFile ? insuranceItemsFromCoverage(coverageFile) : card.insurance;
  const insuranceSourceUrl = coverageFile ? coverageFile.certificate.url : card.insuranceSourceUrl;
  const coverageShowcase = coverageFile
    ? null
    : getCoverageShowcase(card.id, card.insurance) ??
      (card.insurance.length > 0 ? { groups: autoCoverageShowcase(card.insurance, card, pagePhotos), unplaced: [] } : null);
  const currentStatic = CARDS.find((candidate) => candidate.id === id || candidate.name === card.name);
  const isCobaltCard = currentStatic?.id === "cobalt";
  const isCreditBuilder = /secured|guaranteed|credit builder|credit-building|rebuild/i.test(`${card.name} ${card.description}`);

  // The catalogue's partner offer differs from TD's public application.
  const wb = isPrivilege || isAvion ? null : card.welcomeBonus;
  // Some cards encode "no offer" as a headline like "No traditional welcome bonus".
  // Treat those as having no welcome so we don't render awkward "earn no bonus" copy.
  const wbHeadline = wb?.headline ?? "";
  const wbIsNone = /^no\b/i.test(wbHeadline) && /\b(welcome|bonus)\b/i.test(wbHeadline);
  const expiry = offerExpiryStatus(wb?.offer_end_date);
  const wbIsExpired = expiry === "expired";
  const hasWelcome =
    !!wb && !wbIsNone && !wbIsExpired && expiry !== "invalid" && (!!wb.headline || (wb.stages?.length ?? 0) > 0);
  const welcomeValue =
    typeof wb?.estimated_value_cad === "number" && wb.estimated_value_cad > 0
      ? money(wb.estimated_value_cad)
      : null;

  // Welcome value: use the stated CAD value, else derive it from points × point value.
  const welcomePts = parsePoints(wb?.headline);
  const welcomeCad =
    typeof wb?.estimated_value_cad === "number" && wb.estimated_value_cad > 0
      ? wb.estimated_value_cad
      : welcomePts && card.pointValueCpp
        ? Math.round((welcomePts * card.pointValueCpp) / 100)
        : null;

  // If the headline already states a dollar amount (e.g. cashback "$125 cash back"),
  // appending the same value reads as redundant — only add it when it's new info (points cards).
  const headlineHasDollar = /\$\s?\d/.test(wbHeadline);

  // Hero lede: lead with the welcome hook plus its dollar value (new info, not a label restated).
  const heroLede = (() => {
    if (hasWelcome && wb?.headline) {
      // "Earn 5% cash back…" would read "Start with earn 5%…", so drop a leading verb.
      const headline = wb.headline.replace(/^(earn|get)\s+/i, "");
      const h = headline.charAt(0).toLowerCase() + headline.slice(1);
      return welcomeCad && !headlineHasDollar
        ? `Start with ${h}, worth about ${money(welcomeCad)}.`
        : `Start with ${h}.`;
    }
    if (isCreditBuilder)
      return `Review the fees, eligibility, and credit-building features for the ${card.name}.`;
    return `Full earn rates, fees and benefits for the ${card.name}.`;
  })();

  // Hero spec strip: the card's economics at a glance. Each stat only renders if we have the data.
  const heroStats: { label: string; value: string; sub?: string }[] = [
    {
      label: "Annual fee",
      value: card.annualFee > 0 ? feeMoney(card.annualFee) : "$0",
      sub: card.firstYearFree ? "First year free" : undefined,
    },
  ];
  const rewardProgram = details?.rewardLabel ?? rewardLabel(card);
  if (rewardProgram) heroStats.push({ label: "Reward type", value: rewardProgram });
  else if (isCreditBuilder) heroStats.push({ label: "Card type", value: "Credit builder" });
  else heroStats.push({ label: "Card type", value: /low interest|low rate/i.test(`${card.badge} ${card.description}`) ? "Low interest" : "Credit card" });
  if (avionOffer) heroStats.push({ label: "RBC direct offer", value: avionPremium ? "Up to 70,000 pts" : "Up to 55,000 pts", sub: "Apply by Feb 24, 2027" });
  else if (isPrivilege)
    heroStats.push({ label: "Welcome offer", value: "Varies by channel", sub: "Check before applying" });
  else if (hasWelcome)
    heroStats.push({
      label: "Welcome offer",
      value: welcomePts
        ? `${welcomePts.toLocaleString("en-CA")} pts`
        : welcomeValue ?? "Available",
      sub: "Current new-cardmember offer",
    });
  else heroStats.push({
    label: "Welcome offer",
    value: wbIsExpired ? "Previous offer ended" : "Not currently verified",
    sub: wbIsExpired ? "Check the issuer for a replacement offer" : "Offers can change without notice",
  });
  if (avionPremium && !coverageFile) heroStats.push({ label: "Insurance", value: "Travel & device", sub: "Certificate terms apply" });
  else if (insurance.length > 0)
    heroStats.push({ label: "Insurance", value: `${insurance.length} coverages`, sub: "Certificate terms apply" });
  else if (details?.insuranceSummary) heroStats.push({ label: "Insurance", value: details.insuranceSummary.label, sub: "Policy terms apply" });
  else if (isPrivilege) heroStats.push({ label: "Insurance", value: "Travel medical", sub: "Age and trip limits apply" });
  else if (isCostco) heroStats.push({ label: "Insurance", value: "Device & purchase", sub: "Certificate terms apply" });
  else heroStats.push({ label: "Insurance", value: "Not listed", sub: "Confirm with the issuer" });

  // Credit score gauge: built from the minimum (the approval threshold).
  const csr = card.creditScore?.estimated_credit_score_range;

  // Costs & requirements, shown in the same strip as the headline stats.
  heroStats.push({ label: "Purchase interest", value: interestBand(card.purchaseApr), sub: RATE_NOTE });
  heroStats.push(
    csr && typeof csr.min === "number"
      ? { label: "Recommended score", value: `${csr.min}+`, sub: csr.range_label ? `${csr.range_label} · ClearFin estimate` : "ClearFin estimate" }
      : { label: "Recommended score", value: "Not rated", sub: "Issuer approval criteria apply" },
  );
  heroStats.push({
    label: "Foreign transaction fee",
    value: card.fxFee !== null ? `${card.fxFee}%` : "Confirm",
    sub: card.fxFee === 0 ? "No fee on foreign-currency purchases" : card.fxFee === null ? "Check current issuer fee" : undefined,
  });
  heroStats.push(
    card.minIncomePersonal !== null
      ? { label: "Income requirement", value: money(card.minIncomePersonal), sub: card.minIncomeHousehold !== null ? `Or ${money(card.minIncomeHousehold)} household` : "Personal income" }
      : card.minIncomeHousehold !== null
        ? { label: "Income requirement", value: money(card.minIncomeHousehold), sub: "Household income" }
        : { label: "Income requirement", value: "Not stated", sub: "Issuer approval criteria apply" },
  );

  // Plain-language summary of the welcome bonus.
  const wbHeadlineInline = wb?.headline
    ? wb.headline.charAt(0).toLowerCase() + wb.headline.slice(1)
    : null;
  const wbSummary = (() => {
    if (wbHeadlineInline && welcomeValue && !headlineHasDollar)
      return `New cardmembers can earn ${wbHeadlineInline}, worth roughly ${welcomeValue}, by completing the steps below.`;
    if (wbHeadlineInline)
      return `New cardmembers can earn ${wbHeadlineInline} by completing the steps below.`;
    if (welcomeValue)
      return `New cardmembers can unlock a welcome bonus worth roughly ${welcomeValue} by completing the steps below.`;
    return null;
  })();
  const welcomeHeadlineParts = wbHeadline.split(/\s+[—–]\s+/).filter(Boolean);
  const welcomePrimary = welcomeHeadlineParts[0] || "Welcome offer available";
  const welcomeSecondary = welcomeHeadlineParts.slice(1).join(" — ") ||
    (welcomeValue && !headlineHasDollar ? `Estimated value: ${welcomeValue}` : null);

  const strongestRate = CAT.reduce((best, category) =>
    card.rates[category.key] > card.rates[best.key] ? category : best
  );
  const strongestRateValue = card.rates[strongestRate.key];
  const economics: { label: string; value: string; note?: string }[] = [
    { label: "Annual fee", value: card.annualFee > 0 ? feeMoney(card.annualFee) : "$0", note: isCobaltCard ? "$15.99 billed monthly (yearly in Quebec)" : card.firstYearFree ? "First year free" : undefined },
    { label: "Purchase interest", value: interestBand(card.purchaseApr), note: RATE_NOTE },
    { label: "Cash advance interest", value: interestBand(card.cashAdvanceApr), note: RATE_NOTE },
    { label: "Foreign transaction fee", value: card.fxFee !== null ? `${card.fxFee}%` : "Confirm", note: card.fxFee === null ? "Check current issuer fee" : undefined },
    { label: "Income requirement", value: card.minIncomePersonal !== null ? money(card.minIncomePersonal) : "Not stated", note: "Issuer approval criteria apply" },
  ];
  if (card.balanceTransferApr !== null) economics.push({ label: "Balance transfer interest", value: interestBand(card.balanceTransferApr), note: RATE_NOTE });
  if (card.additionalCardFee !== null) economics.push({ label: "Additional card", value: card.additionalCardFee === 0 ? "$0" : money(card.additionalCardFee) });
  if (card.minIncomeHousehold !== null) economics.push({ label: "Household income", value: money(card.minIncomeHousehold), note: "Alternative minimum" });

  const verdictPros = details?.pros ?? (card.pros.length > 0 ? card.pros : [
    card.annualFee === 0 ? "No annual fee to offset" : `Strongest rewards may help offset the ${feeMoney(card.annualFee)} annual fee`,
    strongestRateValue > 0 ? `Up to ${(strongestRateValue * 100).toFixed(strongestRateValue < .01 ? 2 : 1)}% in its strongest spending category` : "Can support credit-building goals when used responsibly",
    ...(card.benefits[0]?.title ? [card.benefits[0].title] : []),
  ]);
  const verdictCons = details?.cons ?? (card.cons.length > 0 ? card.cons : [
    card.annualFee > 0 ? `${feeMoney(card.annualFee)} annual fee` : "Lower rewards outside its strongest categories may apply",
    card.fxFee !== null && card.fxFee > 0 ? `${card.fxFee}% foreign transaction fee` : "Rates, offers, and approval criteria can change",
  ]);

  const quickLinks = [
    ...(isAvion ? [{ href: "#avion-comparison", label: "Compare Avion cards" }] : []),
    { href: "#welcome-offer", label: "Welcome offer" },
    { href: "#earning", label: rewards.length > 0 || strongestRateValue > 0 ? "How you earn" : "Rewards" },
    { href: "#benefits", label: "Benefits" },
    { href: "#insurance", label: "Insurance" },
    { href: "#redemptions", label: "Redemptions" },
    { href: "#verdict", label: "Verdict" },
    { href: "#detailed-review", label: "Detailed review" },
    { href: "#alternatives", label: "Alternatives" },
  ];

  const rankedCategories = CAT
    .map((category) => ({ ...category, rate: card.rates[category.key] }))
    .sort((a, b) => b.rate - a.rate);
  const baseRate = card.rates.other;
  const annualBreakEven = card.annualFee > 0 && strongestRateValue > 0
    ? Math.ceil(card.annualFee / strongestRateValue / 50) * 50
    : null;
  const alternatives = isCostco
    ? CARDS.filter(candidate => ["rogers-world-elite", "rogers-red"].includes(candidate.id))
    : CARDS
    .filter((candidate) => candidate.id !== currentStatic?.id)
    .map((candidate) => ({
      ...candidate,
      affinity:
        (candidate.issuer === card.issuer ? 1000 : 0) +
        (candidate.rates[strongestRate.key] * 500) -
        Math.abs(candidate.annualFee - card.annualFee),
    }))
    .sort((a, b) => b.affinity - a.affinity)
    .slice(0, 3);

  return (
    <div className="cardpg cardpg-pilot">
      <Nav />

      <main className="cardpg-main">
        <BreadcrumbSchema items={[
          { label: "Home", href: "/" },
          { label: "All cards", href: "/credit-cards" },
          { label: card.name, href: `/credit-cards/${encodeURIComponent(card.id)}` },
        ]} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            mainEntityOfPage: `https://www.clearfin.ca/credit-cards/${encodeURIComponent(card.id)}`,
            headline: card.name,
            description: review?.lead ?? heroLede,
            image: card.img ? new URL(card.img, "https://www.clearfin.ca").href : undefined,
            author: { "@type": "Organization", name: "ClearFin", url: "https://www.clearfin.ca/about#editorial" },
            publisher: { "@id": "https://www.clearfin.ca/#organization" },
            inLanguage: "en-CA",
          }).replace(/</g, "\\u003c"),
        }} />
        {/* ── Breadcrumb ── */}
        <nav className="seo-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="seo-breadcrumb-sep" aria-hidden="true">
            {" "}›{" "}
          </span>
          <Link href="/credit-cards">All cards</Link>
          <span className="seo-breadcrumb-sep" aria-hidden="true">
            {" "}›{" "}
          </span>
          <span aria-current="page">{card.name}</span>
        </nav>

        {/* ── Hero: copy left, card right ── */}
        <header className="cardpg-hero">
          <div className="cardpg-hero-copy">
            <p className="cardpg-eyebrow">
              <Link href="/about#editorial">ClearFin review</Link> · {card.issuer}
              {card.network ? ` · ${card.network}` : ""}
            </p>
            <h1 className="cardpg-title">{card.name}</h1>
            <p className="cardpg-lede">{review?.lead ?? heroLede}</p>
            {!existingOnly && card.bankUrl ? (
              <AffiliateDisclosure rebates={getFinlyRebate(card.id, card.bankUrl) !== null} />
            ) : null}
            <div className="cardpg-hero-actions">
              {!existingOnly && card.bankUrl ? (
                <TrackedApplyLink cardId={card.id} href={card.bankUrl} issuer={card.issuer} />
              ) : null}
              {existingOnly ? (
                <Link href="/compare-credit-cards-canada" className="cardpg-cta-secondary">
                  Compare other cards
                </Link>
              ) : (
                <Link href={calculatorLink.href} className="cardpg-cta-secondary">
                  {calculatorLink.label}
                </Link>
              )}
            </div>
            {pair && (
              <p>
                <Link
                  href={`/compare-credit-cards-canada?compare=${card.id},${pair.other}`}
                  prefetch={false}
                  style={{ textDecoration: "underline", textUnderlineOffset: "0.2em" }}
                >
                  {pair.label} <span aria-hidden="true">→</span>
                </Link>
              </p>
            )}
            <div className="cardpg-trustline">
              <span>Independent comparison</span>
              <span>Fees included</span>
              <span>Canadian card data</span>
            </div>

          </div>

          <div className="cardpg-hero-media">
            {!existingOnly && <FinlyRebateBadge
              cardId={card.id}
              applicationUrl={card.bankUrl}
              className="finly-rebate-badge-detail"
            />}
            {card.img ? (
              <Image
                src={card.img}
                alt={card.name}
                width={440}
                height={277}
                priority
                className="cardpg-hero-img"
              />
            ) : null}
            {card.badge ? <span className="cardpg-badge">{card.badge}</span> : null}
          </div>
        </header>
        {existingOnly && review ? (
          <div className="cardpg-body">
            <div className="cardpg-content">
              <section className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">{review.question}</h2>
                <p className="cardpg-intro">{review.answer}</p>
                <p>To check a recent change, compare <a href="https://www.td.com/ca/en/personal-banking/products/todays-rates-and-prime">TD’s published prime rate</a> with the rate in effect during your statement period. Use the Canadian TD Prime Rate for this comparison.</p>
              </section>
              <section className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">What does a change in TD Prime cost?</h2>
                <p className="cardpg-intro">If TD Prime rises by 0.25 percentage points and your margin stays the same, your annual rate rises by the same amount. On a $3,000 average daily balance, that adds about $0.62 in interest over 30 days.</p>
                <table className={editorial.interest}>
                  <thead><tr><th scope="col">Average daily balance</th><th scope="col">Extra interest over 30 days</th></tr></thead>
                  <tbody>
                    {[1000, 3000, 5000].map(balance => (
                      <tr key={balance}>
                        <th scope="row">{money(balance)}</th>
                        <td>${(balance * 0.0025 * 30 / 365).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className={editorial.note}>These estimates assume the change applies for all 30 days in a 365-day year and the balance accrues interest throughout. A decrease of the same size saves the same amount under those assumptions.</p>
                <p><Link href={review.related}>{review.linkText}</Link></p>
              </section>
              <section className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">Do purchases and cash advances cost the same?</h2>
                <p className="cardpg-intro">TD lists the same variable rate for both, but interest can start at different times. Pay the full new balance by the due date to avoid interest on eligible new purchases. Cash advances accrue interest from the transaction date and may also carry a fee.</p>
                <h2 className="cardpg-h2">Which TD Emerald benefits are included?</h2>
                <p>Eligible purchases have purchase security and extended warranty protection, subject to policy limits and exclusions. TD offers travel medical and trip cancellation or interruption insurance separately for purchase.</p>
                <p><a href={review.source}>Check TD’s Emerald benefits and account information</a> · <a href="https://www.td.com/content/dam/tdct/document/pdf/personal-banking/12128-599186-cha-25-a1-en.pdf#page=19">Read the TD cardholder agreement (PDF)</a></p>
              </section>
              <section className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">Looking for a lower borrowing cost?</h2>
                <p>If you plan to move an existing balance, compare the transfer fee and interest through your expected payoff date. Include the regular rate on any amount left when the promotion ends.</p>
                <p><Link href="/blog/best-balance-transfer-credit-cards-canada">Compare Canadian balance transfer offers</Link></p>
              </section>
            </div>
          </div>
        ) : (
          <>

        <dl className="cardpg-hero-stats cardpg-keyfacts">
          {heroStats.map((s) => (
            <div className="cardpg-stat" key={s.label}>
              <dt className="cardpg-stat-label">{s.label}</dt>
              <dd className="cardpg-stat-value">{s.value}</dd>
              {s.sub ? <p className="cardpg-stat-sub">{s.sub}</p> : null}
            </div>
          ))}
        </dl>

        <div className="cardpg-editorial">
          <article className={review && !isAvion ? `cardpg-bottomline ${editorial.answer}` : "cardpg-bottomline"}>
            <div className="cardpg-bottomline-kicker">The ClearFin bottom line</div>
            {review ? (
              <>
                {review.application && (
                  <>
                    <h2>{review.application.question}</h2>
                    <p>{review.application.answer}</p>
                    <p><a href={review.source}>View Canadian Tire Bank’s card options and application links</a></p>
                  </>
                )}
                <h2>{review.question}</h2>
                <p>{review.answer}</p>
                {isAvion ? (
                  <div className={styles.links}>
                    <Link href={review.related}>{review.linkText} <span aria-hidden="true">→</span></Link>
                    <a href={review.source}>Check RBC terms <span aria-hidden="true">↗</span></a>
                  </div>
                ) : (
                  <p><Link href={review.related}>{review.linkText}</Link></p>
                )}
                {isPrivilege && (
                  <p><Link href="/compare-credit-cards-canada?compare=td-aeroplan-privilege,td-aeroplan">Compare both TD Aeroplan cards with your spending</Link>. The estimate excludes lounge visits and checked bags.</p>
                )}
                {isAvion ? null : review.application ? (
                  <p><Link href={review.application.href}>{review.application.label}</Link></p>
                ) : (
                  <small className="cardpg-reviewed">
                    <a href={review.source}>Check {card.issuer} terms</a>
                  </small>
                )}
              </>
            ) : (
              <>
            <h2>{card.badge || `${card.issuer} credit card`}</h2>
            <p>
              {card.editorialSummary ? `${card.editorialSummary} ` : ""}
              {strongestRateValue > 0
                ? `Its strongest published earn rate in our data is ${(strongestRateValue * 100).toFixed(strongestRateValue < .01 ? 2 : 1)}% on ${strongestRate.label.toLowerCase()}. `
                : "This card is designed primarily for access to credit rather than rewards. "}
              {card.annualFee > 0
                ? `The ${feeMoney(card.annualFee)} annual fee should be weighed against the rewards and benefits you expect to use.`
                : "With no annual fee, it can be easier to keep long term without needing rewards to offset a yearly cost."}
            </p>
            {card.reviewedAt ? (
              <small className="cardpg-reviewed">
                Checked {card.reviewedAt} · {card.researchLevel === "certificate"
                  ? "Product page and insurance certificate"
                  : card.researchLevel === "product-page"
                    ? "Official product page"
                    : "Official issuer catalogue"}
              </small>
            ) : null}
              </>
            )}
          </article>
          <nav className="cardpg-onpage" aria-label="On this page">
            <span>On this page</span>
            <div>{quickLinks.map((link) => <a href={link.href} key={link.href}>{link.label}</a>)}</div>
          </nav>
        </div>

        {/* ── Body: single-column content ── */}
        <div className="cardpg-body">
          <div className="cardpg-content">
            {card.id === "desjardins-cash-world" && (
              <section className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">Desjardins World Elite Mastercard comparison</h2>
                <h3>Cash Back World Elite or Odyssey World Elite?</h3>
                <p>Cash Back World Elite earns $240 on $6,000 in eligible groceries. The <Link href="/credit-cards/desjardins-odyssey-world">Odyssey World Elite Mastercard</Link> earns 180 BONUSDOLLARS at 3% on the same purchases. Both figures are before annual fees.</p>
                <p>For a week away, check the insurance first. Cash Back covers eligible trips of up to three days. Odyssey costs $30 more per year and covers eligible trips of up to 60 days, subject to age and policy conditions. <a href="https://www.desjardins.com/en/credit-cards/odyssey-world-elite-mastercard.html">Check Odyssey coverage</a>.</p>
                <h3>When does the no-fee Visa make sense?</h3>
                <p>The <Link href="/credit-cards/desjardins-cashback-visa">Cash Back Visa</Link> suits lighter grocery spending. It also earns up to 2% on eligible pre-authorized payments. <a href="https://www.desjardins.com/en/credit-cards/cash-back-visa.html">Check Visa rates and limits</a>.</p>
              </section>
            )}
            {isAvion && (
              <section id="avion-comparison" className={`cardpg-block ${styles.comparison}`} aria-labelledby="avion-heading">
                <div className="cardpg-section-head">
                  <div>
                    <span>RBC Avion</span>
                    <h2 id="avion-heading" className="cardpg-h2">Visa Infinite vs. Infinite Privilege</h2>
                  </div>
                </div>
                <table aria-labelledby="avion-heading">
                  <thead>
                    <tr>
                      <th scope="col">Card features</th>
                      <th scope="col">
                        <Image src="/cards/rbc-avion-infinite.webp" alt="" width={84} height={53} unoptimized />
                        Infinite
                      </th>
                      <th scope="col">
                        <Image src="/cards/rbc-avion-privilege.webp" alt="" width={84} height={53} unoptimized />
                        Privilege
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Annual fee</th><td>$120</td><td>$399</td></tr>
                    <tr><th scope="row">Additional card</th><td>$50</td><td>$99</td></tr>
                    <tr><th scope="row">Minimum personal income</th><td>$60,000</td><td>$200,000</td></tr>
                    <tr><th scope="row">Or household income</th><td>$100,000</td><td>$200,000</td></tr>
                    <tr><th scope="row">Points per $1 on eligible travel</th><td>1.25</td><td>1.25</td></tr>
                    <tr><th scope="row">Points per $1 on other eligible purchases</th><td>1</td><td>1.25</td></tr>
                    <tr><th scope="row">Lounge visits per membership year</th><td>None</td><td>6</td></tr>
                  </tbody>
                </table>
                <div className={styles.insight}>
                  <div>
                    <h3>Is the $279 upgrade worth it?</h3>
                    <p>On $20,000 in non-travel purchases, Privilege earns 5,000 extra points. At one cent per point, that covers $50 of the fee difference. You’d need <strong>$229 more in benefits</strong> to break even.</p>
                  </div>
                  <a href="#detailed-review">See the math <span aria-hidden="true">↓</span></a>
                </div>
              </section>
            )}
            {isPrivilege && (
              <article className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">Which flights qualify for Maple Leaf Lounge access?</h2>
                <p>In December 2026, primary and additional Privilege cardholders can use eligible Maple Leaf Lounges and Air Canada Cafés in Canada and the U.S. before a same-day departure marketed or operated by Air Canada, Rouge, Air Canada Express or a Star Alliance carrier. Link your Aeroplan number and check your terminal. Signature Suites are excluded.</p>
                <h3>What changes in January 2027?</h3>
                <p>TD says worldwide Maple Leaf Lounge access for the cardholder and a guest starts January 12, subject to eligibility. From January 25, TD expects primary annual fees of $699 for Privilege and $159 for Infinite. That raises the gap to $540. Existing cardholders pay the new fee when it next comes due on or after January 25.</p>
                <p className={editorial.note}>See TD’s notices for <a href="https://www.td.com/ca/en/personal-banking/products/credit-cards/aeroplan/aeroplan-visa-infinite-privilege-card-faq">Infinite Privilege</a> and <a href="https://www.td.com/ca/en/personal-banking/products/credit-cards/aeroplan/aeroplan-visa-infinite-card-faq">Infinite</a>.</p>
              </article>
            )}
            {card.id === "td-platinum-travel" && (
              <section className={`cardpg-block ${editorial.panel}`}>
                <h2 className="cardpg-h2">Which TD travel credit card fits your trips?</h2>
                <div style={{ overflowX: "auto" }}>
                  <table className={editorial.travel}>
                    <thead><tr><th scope="col">TD card</th><th scope="col">Annual fee</th><th scope="col">When to consider it</th></tr></thead>
                    <tbody>
                      <tr><th scope="row"><Link href="/credit-cards/td-rewards-visa">Rewards Visa</Link></th><td>$0</td><td>You travel occasionally and want TD Rewards without a fixed cost.</td></tr>
                      <tr><th scope="row">Platinum Travel Visa</th><td>$89</td><td>You use Expedia for TD and can cover the fee through extra rewards and benefits.</td></tr>
                      <tr><th scope="row"><Link href="/credit-cards/td-first-class">First Class Travel Visa Infinite</Link></th><td>$139</td><td>You can use more than $50 in extra value over Platinum each year and meet the $60,000 personal or $100,000 household income minimum.</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className={editorial.note}>
                  All three earn TD Rewards Points. For Air Canada redemptions, compare the <Link href="/credit-cards/td-aeroplan">TD Aeroplan Visa Infinite</Link> separately.
                  Check <a href="https://www.td.com/ca/en/personal-banking/products/credit-cards/travel-rewards">TD’s eligibility and current offers</a>. Fees above exclude introductory rebates.
                </p>
              </section>
            )}
            <div className="cardpg-split">
            {/* ── Welcome bonus (promoted) ── */}
            <article className="cardpg-block" id="welcome-offer">
              <div className="cardpg-icon-heading">
                <span data-icon="gift"><CardPageIcon name="gift" /></span>
                <h2 className="cardpg-h2">Welcome bonus</h2>
              </div>
              {avionOffer ? (
                <div className="cardpg-data-note">
                  <strong>RBC direct offer through February 24, 2027</strong>
                  <p>Eligible new applicants can earn up to {avionPremium ? "70,000" : "55,000"} Avion points. RBC offers 35,000 on approval and 20,000 more for $5,000 of qualifying purchases in the first six months.{avionPremium && " The remaining 15,000 are a one-time anniversary bonus. Keep the account open and in good standing through the first anniversary."}</p>
                  <p>Partner offers may differ. Compare <a href={review?.source}>RBC’s direct terms</a> with the terms on your application.</p>
                </div>
              ) : isPrivilege ? (
                <div className="cardpg-data-note">
                  <strong>TD direct offer checked December 16, 2026</strong>
                  <p>TD advertised up to 100,000 Aeroplan points for eligible new accounts. The first purchase earns 20,000 points and $12,000 spent within 180 days earns another 30,000. The remaining 50,000 are a one-time anniversary bonus requiring $24,000 in spending within 12 months and the account to reach its first anniversary.</p>
                  <p>Partner offers may differ. Compare the <a href={review?.source}>TD direct terms</a> with the offer on your application before submitting.</p>
                </div>
              ) : hasWelcome ? (
                <>
                <div className="cardpg-welcome-compact">
                  <strong>{welcomePrimary}</strong>
                  {welcomeSecondary ? <span>{welcomeSecondary}</span> : null}
                </div>
                {(wb?.stages?.length ?? 0) > 0 ? (
                  <div className="cardpg-welcome-steps">
                    <p className="cardpg-sublabel">How to earn it</p>
                    <ul className="cardpg-wb-steps">
                      {wb!.stages!.map((stage, i) => (
                        <li className="cardpg-wb-step" key={`${stage.reward}-${i}`}>
                          <span className="cardpg-wb-reward">{stage.reward}</span>
                          <span className="cardpg-wb-req">{stage.requirement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : wbSummary ? <p className="cardpg-welcome-requirement">{wbSummary}</p> : null}
                {wb?.offer_end_date ? <p className="cardpg-offer-end">Offer ends {wb.offer_end_date}</p> : null}
                {wb?.eligibility ? (
                  <details className="cardpg-offer-terms">
                    <summary>Offer details</summary>
                    <p>{wb.eligibility}</p>
                  </details>
                ) : null}
                </>
              ) : (
                <div className="cardpg-data-note">
                  <strong>{wbIsExpired ? "The previously recorded welcome offer has ended." : "No current welcome offer is verified in ClearFin's catalogue."}</strong>
                  <p>{wbIsExpired ? "ClearFin has hidden the expired terms. Check the issuer page for any replacement offer." : "Issuer promotions change frequently. Check the card's official page before applying."}</p>
                </div>
              )}
            </article>

            <div className="cardpg-split-rule" aria-hidden="true" />

            {/* ── How you earn ── */}
            {rewards.length > 0 ? (
              <article className="cardpg-block" id="earning">
                <h2 className="cardpg-h2">How you earn</h2>
                <ul className="cardpg-rewards">
                  {rewards.map((r, index) => (
                    <li className="cardpg-reward" key={r}>
                      <span className="cardpg-reward-icon" data-icon={earningIconFor(r, index)}><CardPageIcon name={earningIconFor(r, index)} /></span>
                      <span className="cardpg-reward-copy">{r}</span>
                    </li>
                  ))}
                </ul>
                {capNote || earnCaps.length > 0 ? (
                <div className="cardpg-earncaps">
                  {capNote ? <p className="cardpg-capnote"><strong>Reward limits:</strong> {capNote}</p> : null}
                  {earnCaps.length > 0 ? (
                    <div className="cardpg-caps">{earnCaps.map((cap, index) => <p key={`${cap.title}-${index}`}><strong>{cap.title}</strong><span>{cap.text}</span></p>)}</div>
                  ) : null}
                </div>
              ) : null}
              </article>
            ) : strongestRateValue > 0 ? (
              <article className="cardpg-block" id="earning">
                <h2 className="cardpg-h2">How you earn</h2>
                <div className="cardpg-rate-grid">
                  {CAT.map((c) => (
                    <div className="cardpg-rate" key={c.key}>
                      <span className="cardpg-rate-icon" aria-hidden="true">
                        {c.icon}
                      </span>
                      <span className="cardpg-rate-cat">{c.label}</span>
                      <span className="cardpg-rate-val">
                        {(card.rates[c.key] * 100).toFixed(card.rates[c.key] < 0.01 ? 2 : 1)}%
                      </span>
                    </div>
                  ))}
                </div>
                {capNote || earnCaps.length > 0 ? (
                <div className="cardpg-earncaps">
                  {capNote ? <p className="cardpg-capnote"><strong>Reward limits:</strong> {capNote}</p> : null}
                  {earnCaps.length > 0 ? (
                    <div className="cardpg-caps">{earnCaps.map((cap, index) => <p key={`${cap.title}-${index}`}><strong>{cap.title}</strong><span>{cap.text}</span></p>)}</div>
                  ) : null}
                </div>
              ) : null}
              </article>
            ) : (
              <article className="cardpg-block cardpg-no-rewards" id="earning">
                <span data-icon="shield"><CardPageIcon name="shield" /></span>
                <div>
                  <p className="cardpg-sublabel">Rewards position</p>
                  <h2 className="cardpg-h2">Built for credit—not points</h2>
                  <p className="cardpg-intro">This product does not currently list purchase rewards in ClearFin&apos;s catalogue. Its value is access to credit and responsible account management rather than points or cash back.</p>
                </div>
              </article>
            )}
            <EqualColumns />
            </div>
          </div>
        </div>

        {/* ── Full-width detail: perks + verdict ── */}
        <div className="cardpg-wide">
          {/* ── Perks & coverage: first 8 (two rows) shown, rest behind a toggle ── */}
          <article className="cardpg-block" id="benefits">
            <div className="cardpg-section-head">
              <div>
                <span>Beyond the points</span>
                <h2 className="cardpg-h2">Benefits that come with the card</h2>
              </div>
              <p>Consider these extras by the value they add to purchases and experiences you already use.</p>
            </div>
            {benefitShowcase ? (
              <>
                <BenefitShowcase groups={benefitShowcase.groups} cardName={card.name} />
                {benefitShowcase.unplaced.length > 0 ? (
                  <div className="cardpg-perks bshow-unplaced">
                    {benefitShowcase.unplaced.map((b, index) => (
                      <div className="cardpg-perk" key={b.title}>
                        <span className="cardpg-perk-icon" data-icon={benefitIconFor(`${b.title} ${b.description}`, index)}><CardPageIcon name={benefitIconFor(`${b.title} ${b.description}`, index)} /></span>
                        <div>
                          <p className="cardpg-perk-title">{b.title}</p>
                          {b.description ? <p className="cardpg-perk-body">{b.description}</p> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            ) : card.benefits.length > 0 ? (
              <>
              <div className="cardpg-perks">
                {card.benefits.slice(0, 8).map((b, index) => (
                  <div className="cardpg-perk" key={b.title}>
                    <span className="cardpg-perk-icon" data-icon={benefitIconFor(`${b.title} ${b.description}`, index)}><CardPageIcon name={benefitIconFor(`${b.title} ${b.description}`, index)} /></span>
                    <div>
                      <p className="cardpg-perk-title">{b.title}</p>
                      {b.description ? <p className="cardpg-perk-body">{b.description}</p> : null}
                    </div>
                  </div>
                ))}
              </div>
              {card.benefits.length > 8 ? (
                <details className="cardpg-perks-disc">
                  <summary className="cardpg-perks-toggle">
                    <span className="cardpg-perks-toggle-more">
                      Show all {card.benefits.length} benefits
                    </span>
                    <span className="cardpg-perks-toggle-less">Show fewer</span>
                  </summary>
                  <div className="cardpg-perks cardpg-perks-extra">
                    {card.benefits.slice(8).map((b, index) => (
                      <div className="cardpg-perk" key={b.title}>
                        <span className="cardpg-perk-icon" data-icon={benefitIconFor(`${b.title} ${b.description}`, index + 8)}><CardPageIcon name={benefitIconFor(`${b.title} ${b.description}`, index + 8)} /></span>
                        <div>
                          <p className="cardpg-perk-title">{b.title}</p>
                          {b.description ? (
                            <p className="cardpg-perk-body">{b.description}</p>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}
              </>
            ) : (
              <div className="cardpg-data-note">
                <strong>No additional benefit is verified in ClearFin&apos;s catalogue.</strong>
                <p>Network and issuer benefits can change. Review the issuer&apos;s benefit guide before applying.</p>
              </div>
            )}
          </article>

          <article className="cardpg-block cardpg-insurance-block" id="insurance">
            <div className="cardpg-section-head">
              <div>
                <span>Protection included</span>
                <h2 className="cardpg-h2">Insurance at a glance</h2>
              </div>
              <p>{avionPremium && !coverageFile ? "RBC includes travel, mobile device and purchase protection. Conditions and exclusions apply." : insurance.length > 0 ? `${insurance.length} coverage${insurance.length === 1 ? "" : "s"} listed. Key terms are summarized below; full certificate terms apply.` : details?.insuranceSummary ? details.insuranceSummary.description : isPrivilege ? "TD lists travel medical, trip cancellation and trip interruption insurance." : isCostco ? "CIBC lists mobile device insurance, purchase security and extended warranty coverage." : "No included coverage is verified in ClearFin's current catalogue."}{coverageFile ? <>{" "}<Link href={`/coverage/${coverageFile.slug}`}>Check your coverage →</Link></> : null}</p>
            </div>
            {avionPremium ? (
              <div className="cardpg-data-note">
                <h3>Does Avion Privilege cover my phone?</h3>
                <p>Eligible mobile devices have up to $1,500 in coverage. For an outright purchase, pay the full price with this card, Avion points or both. The mobile device policy starts 121 days after the qualifying purchase. Activate cellular devices with a provider. If financing through a plan, charge every monthly wireless bill to the card for the full plan term.</p>
                <h3>How long does emergency medical coverage last?</h3>
                <p>For eligible trips outside your province or territory, the certificate covers the first 31 consecutive days if you are under 65 and the first 7 days if you are 65 or older. Check exclusions for pre-existing conditions and arrange any needed extension before departure.</p>
                <a href="https://www.rbcroyalbank.com/credit-cards/travel/rbc-avion-visa-infinite-privilege/rbc-visa-avion-infinite-privilege-certificate-of-insurance.pdf">Read RBC’s Privilege insurance certificate (PDF)</a>
              </div>
            ) : null}
            {insurance.length > 0 && (!avionPremium || coverageFile) ? (
              <>
              {coverageShowcase ? (
                <BenefitShowcase groups={coverageShowcase.groups} cardName={card.name} />
              ) : null}
              {(coverageShowcase ? coverageShowcase.unplaced : insurance).length > 0 ? (
              <div className={`cardpg-insurance-grid${coverageShowcase ? " bshow-unplaced" : ""}`}>
                {(coverageShowcase ? coverageShowcase.unplaced : insurance).map((item, index) => {
                  const icon = protectionIconFor(coverageFile ? item.title : `${item.title} ${item.description}`, index);
                  return <div className="cardpg-insurance-item" key={item.title}>
                    <span data-icon={icon}><CardPageIcon name={icon} /></span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </div>;
                })}
              </div>
              ) : null}
              <div className="cardpg-policy-note">
                <p>
                  Coverage is subject to eligibility, exclusions, limits, payment requirements, and claim rules in the insurance certificate.
                </p>
                {insuranceSourceUrl ? (
                  <a href={insuranceSourceUrl} target="_blank" rel="noopener noreferrer">
                    Review official insurance details ↗
                  </a>
                ) : null}
              </div>
              </>
            ) : avionPremium ? null : isCostco || isPrivilege || details?.insuranceSummary ? (
              <div className="cardpg-data-note">
                <p>Check payment requirements, exclusions and claim deadlines in the insurance certificate before relying on coverage.</p>
                <a href={review?.source}>Review {details?.insuranceSummary ? card.issuer : isPrivilege ? "TD’s" : "CIBC’s"} insurance information ↗</a>
              </div>
            ) : (
              <div className="cardpg-data-note">
                <strong>Insurance is not currently listed for this product.</strong>
                <p>This does not prove that coverage is unavailable. Confirm the issuer&apos;s current certificate and benefit guide before relying on protection.</p>
                {card.sourceUrl ? <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer">Check the official card page ↗</a> : null}
              </div>
            )}
          </article>

          <article className="cardpg-block" id="redemptions">
            <div className="cardpg-section-head">
              <div><span>Using your rewards</span><h2 className="cardpg-h2">Redemption options</h2></div>
              <p>{isAvion ? <a href={review?.source}>Review RBC’s Avion terms</a> : isPrivilege ? <a href={review?.source}>Review TD’s Aeroplan terms</a> : details ? <a href={details.terms}>Read the issuer’s rewards terms (PDF)</a> : "Redemption values and availability may vary by option and can change."}</p>
            </div>
            {redemptions.length > 0 ? (
              <div className="cardpg-redemptions">
                {redemptions.map((redemption, index) => {
                  const icon = redemptionIconFor(redemption, index);
                  return <div key={redemption}><span data-icon={icon}><CardPageIcon name={icon} /></span><p>{redemption}</p></div>;
                })}
              </div>
            ) : (
              <div className="cardpg-data-note">
                <strong>No redemption program is verified for this card.</strong>
                <p>Confirm whether the product earns points or cash back on the issuer&apos;s current page.</p>
              </div>
            )}
            {/* FinlyWealth embeds experiment: points calculator for this card's program. */}
            {FINLY_EMBED_BY_CARD[card.id] ? <FinlyEmbed embedKey={FINLY_EMBED_BY_CARD[card.id]} /> : null}
          </article>

          {/* ── Pros & cons ── */}
          <article className="cardpg-block" id="verdict">
              <h2 className="cardpg-h2">The verdict</h2>
              <div className="cardpg-proscons">
                  <div className="cardpg-pros">
                    <p className="cardpg-pc-head">What we like</p>
                    <ul>
                      {verdictPros.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="cardpg-cons">
                    <p className="cardpg-pc-head">Worth noting</p>
                    <ul>
                      {verdictCons.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
              </div>
          </article>

          <article className="cardpg-block cardpg-review" id="detailed-review">
            <div className="cardpg-section-head">
              <div><span>ClearFin analysis</span><h2 className="cardpg-h2">Our detailed review</h2></div>
              <p>A practical reading of where the card earns, what the fee buys, and which limits matter.</p>
            </div>
            <div className="cardpg-review-lede">
              <strong>{card.badge || card.name}</strong>
              <p>{details?.summary || card.editorialSummary || card.description || `${card.name} is a ${card.issuer} card with ${card.annualFee > 0 ? `a ${feeMoney(card.annualFee)} annual fee` : "no annual fee"}.`}</p>
            </div>
            <div className="cardpg-review-grid">
              <article>
                <span data-icon={REVIEW_ICONS[0]}><CardPageIcon name={REVIEW_ICONS[0]} /></span>
                <div><h3>How the rewards work</h3><p>
                  {details ? details.earning : strongestRateValue > 0
                    ? `${rankedCategories.filter((category) => category.rate === strongestRateValue).map((category) => category.label).join(", ")} receive the strongest estimated return at ${(strongestRateValue * 100).toFixed(strongestRateValue < .01 ? 2 : 1)}%. ${baseRate > 0 ? `Purchases outside the accelerated categories earn an estimated ${(baseRate * 100).toFixed(baseRate < .01 ? 2 : 1)}%.` : "Purchases outside rewarded categories may not earn additional value."}`
                    : "This card does not currently list a rewards return in ClearFin's catalogue. Its value is primarily tied to credit access and account management rather than points or cash back."}
                </p></div>
              </article>
              <article>
                <span data-icon={REVIEW_ICONS[1]}><CardPageIcon name={REVIEW_ICONS[1]} /></span>
                <div><h3>What the annual cost means</h3><p>
                  {card.annualFee === 0
                    ? "There is no annual fee to recover, which can make the card easier to keep for credit-history length or occasional use. Interest and other transaction fees can still apply."
                    : details?.feeComparison ? details.feeComparison
                    : isPrivilege
                      ? "If you value each lounge visit at $30, eight visits save $240. That leaves $220 of the December fee difference, or $300 under the announced January fees, for other extra benefits to cover. This example excludes welcome offers and fee rebates."
                    : annualBreakEven
                      ? `Using the strongest estimated category return alone, roughly ${money(annualBreakEven)} in annual spending at that rate would equal the ${feeMoney(card.annualFee)} fee before considering the value of insurance, partner benefits, or a welcome offer.`
                      : `The ${feeMoney(card.annualFee)} annual fee should be justified primarily by benefits you will actually use.`}
                </p></div>
              </article>
              <article>
                <span data-icon={REVIEW_ICONS[2]}><CardPageIcon name={REVIEW_ICONS[2]} /></span>
                <div><h3>Who it may suit</h3><p>
                  {details ? details.audience : strongestRateValue > 0
                    ? `This card is most relevant for someone who spends consistently on ${rankedCategories.slice(0, 2).map((category) => category.label.toLowerCase()).join(" and ")}${card.annualFee === 0 ? " and prefers to avoid a yearly fee" : " and can use enough of the included value to justify the yearly cost"}.`
                    : "It may suit someone prioritizing access to credit or rebuilding history, provided the issuer's approval terms and any security-deposit requirements fit their situation."}
                </p></div>
              </article>
              <article>
                <span data-icon={REVIEW_ICONS[3]}><CardPageIcon name={REVIEW_ICONS[3]} /></span>
                <div><h3>What to examine before applying</h3><p>
                  Compare the purchase interest rate, foreign-transaction fee, approval requirements, reward limits, and insurance certificates. Pay particular attention to merchant-category rules because a store may not receive the reward rate its products appear to suggest.
                </p></div>
              </article>
            </div>
          </article>

          <article className="cardpg-block" id="alternatives">
            <div className="cardpg-section-head">
              <div><span>Other cards to examine</span><h2 className="cardpg-h2">Compare your alternatives</h2></div>
              <Link href="/credit-cards">Browse all {CARDS.length} cards →</Link>
            </div>
            {isCostco && <p className={editorial.note}>With a qualifying service, the Rogers Red World Elite Mastercard earns 2% on eligible Canadian-dollar purchases. <a href="https://www.rogersbank.com/en/rogers_red_worldelite_mastercard_details/">Check Rogers Bank eligibility and rates</a>.</p>}
            <div className={isCostco ? `cardpg-alternatives ${editorial.pair}` : "cardpg-alternatives"}>
              {alternatives.map((alternative) => {
                const alternativeBest = Math.max(...Object.values(alternative.rates));
                return (
                  <Link href={`/credit-cards/${alternative.id === "cobalt" ? "Amex-cobalt" : alternative.id}`} key={alternative.id}>
                    <span>{alternative.issuer}</span>
                    <div className="cardpg-alternative-title">
                      <Image src={alternative.img} alt="" width={78} height={49} />
                      <h3>{alternative.name}</h3>
                    </div>
                    <p>{isCostco ? alternative.id === "rogers-world-elite" ? "Compare the 1.5% base rate on eligible Canadian-dollar purchases with CIBC’s 1% in warehouses." : "Check whether your Rogers service qualifies for the higher earn rate." : alternative.badge}</p>
                    <div><small>Annual fee</small><strong>{alternative.annualFee === 0 ? "$0" : feeMoney(alternative.annualFee)}</strong></div>
                    {!isCostco && !isAvion && (<div><small>Strongest rate</small><strong>{(alternativeBest * 100).toFixed(alternativeBest < .01 ? 2 : 1)}%</strong></div>)}
                    <em>View review →</em>
                  </Link>
                );
              })}
            </div>
          </article>
        </div>

        {/* ── Disclosure ── */}
        <p className="cardpg-disclosure">
          Issuer terms apply. ClearFin may earn a commission from FinlyWealth if you apply through
          links on this page.{" "}
          <Link href="/disclosures">How we make money</Link>.
          {card.sourceUrl ? card.reviewedAt
            ? <> Card facts were checked against the <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer">issuer&apos;s official source</a>.{!isPrivilege && !isAvion && card.researchNote ? ` ${card.researchNote}` : ""}</>
            : <> Confirm current terms on the <a href={card.sourceUrl} target="_blank" rel="noopener noreferrer">issuer&apos;s official page</a>.</>
          : null}
        </p>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
