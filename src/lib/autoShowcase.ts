/**
 * Automatic benefit showcase for every card page that has no hand-written entry
 * in benefitShowcase.ts. Benefits are sorted into themes by keyword, each theme
 * has one shared ClearFin photo, and a card shows at most one photo per theme —
 * further benefits of the same theme become compact cards, so no photo repeats.
 *
 * Text is never rewritten: the headline is the benefit's own title, the summary
 * is the first sentence of its own description, and the full description sits
 * behind the "+".
 */
import type { ResolvedShowcaseGroup, ResolvedShowcaseItem } from "@/lib/benefitShowcase";
import { CARDS } from "@/lib/cards";

type Entry = { title: string; description?: string | null };

type Theme =
  | "phone" | "travelInsurance" | "purchase" | "carCover"
  | "lounge" | "nexus" | "hotel" | "airline" | "travelCredit" | "car" | "travel"
  | "dining" | "grocery" | "gas" | "entertainment" | "shopping"
  | "rewards" | "account";

type GroupKey = "travel" | "everyday" | "protection" | "extras";

const P = "/images/benefits/amex-platinum";
const T = "/images/benefits/themes";

const THEME_PHOTO: Partial<Record<Theme, { src: string; alt: string }>> = {
  lounge: { src: `${P}/lounge.webp`, alt: "Bright airport lounge with a curved bar and runway views" },
  nexus: { src: `${P}/nexus.webp`, alt: "Traveller with a carry-on walking past a queue in a bright airport hall" },
  hotel: { src: `${P}/hotel-status.webp`, alt: "Guest receiving a key card at a boutique hotel front desk" },
  airline: { src: `${T}/airline.webp`, alt: "Traveller handing over a suitcase at an airport check-in counter" },
  travelCredit: { src: `${P}/travel-credit.webp`, alt: "Couple relaxing in a stone pool at a sunny villa" },
  travel: { src: `${T}/airline.webp`, alt: "Traveller handing over a suitcase at an airport check-in counter" },
  car: { src: `${P}/car-rental.webp`, alt: "Couple loading luggage into a rental car at a mountain lookout" },
  carCover: { src: `${P}/car-rental.webp`, alt: "Couple loading luggage into a rental car at a mountain lookout" },
  dining: { src: `${P}/dining.webp`, alt: "Friends sharing plates at a warm, busy restaurant" },
  grocery: { src: `${T}/groceries.webp`, alt: "Fresh groceries being unpacked on a bright kitchen counter" },
  gas: { src: `${T}/gas.webp`, alt: "Refuelling a car at a bright gas station at dusk" },
  entertainment: { src: `${T}/entertainment.webp`, alt: "Friends laughing on a sofa while watching a show" },
  shopping: { src: `${T}/shopping.webp`, alt: "Smiling shopper with bags on a sunny city street" },
  phone: { src: `${T}/phone.webp`, alt: "Hands holding a smartphone with a cracked screen at a café table" },
  travelInsurance: { src: `${P}/travel-coverage.webp`, alt: "Traveller smiling at her phone in an airplane window seat" },
  purchase: { src: `${P}/purchase-coverage.webp`, alt: "Customer tapping a card to pay at a bright café counter" },
};

/**
 * Per-card photo variety. Like Amex's own pages, each card's benefit photos are
 * chosen to fit who that card is for: premium cards get calmer, upscale scenes;
 * mid-fee cards get energetic travel and family scenes; no-fee cards get
 * relatable everyday scenes. Within a tier, a stable hash of the card id picks
 * the photo, so neighbouring cards look different but a card never changes.
 */
export type CardTier = "premium" | "mid" | "nofee";

export function tierFor(annualFee: number | null | undefined): CardTier {
  const fee = annualFee ?? 0;
  return fee >= 250 ? "premium" : fee > 0 ? "mid" : "nofee";
}

type Photo = { src: string; alt: string };
const V = "/images/benefits/variants";
const v = (name: string, alt: string): Photo => ({ src: `${V}/${name}.webp`, alt });

/** Pools per theme and tier. A tier with no entry borrows the theme's other tiers. */
const VARIANTS: Partial<Record<Theme, Partial<Record<CardTier, Photo[]>>>> = {
  purchase: {
    premium: [THEME_PHOTO.purchase!, v("purchase-premium-3", "Woman examining a leather handbag in a minimalist boutique"), v("purchase-mid-8", "Man paying for a camera at a camera shop counter"), v("purchase-mid-3", "Two friends trying out a sofa in a furniture showroom"), v("purchase-premium-4", "Man trying on a wristwatch at an elegant jewellery counter")],
    mid: [v("purchase-mid-1", "Couple carrying a new TV box into their apartment"), v("purchase-mid-2", "Woman paying for a new bicycle at a neighbourhood bike shop"), v("purchase-mid-3", "Two friends trying out a sofa in a furniture showroom"), v("purchase-mid-4", "Woman buying a stand mixer at a kitchenware store counter"), v("purchase-mid-5", "Couple assembling a new bookshelf in their living room"), v("purchase-mid-6", "Father fitting a bike helmet on his daughter in a sports store"), v("purchase-mid-7", "Woman trying on running shoes in a sports store"), v("purchase-mid-8", "Man paying for a camera at a camera shop counter"), THEME_PHOTO.purchase!, v("purchase-mid-9", "Couple carrying a new mattress box up their front steps")],
    nofee: [v("purchase-nofee-1", "Student tapping a card to pay for headphones at an electronics counter"), v("purchase-nofee-2", "Young person unboxing a new laptop at a home desk"), v("purchase-nofee-3", "Paying by phone for a plant at an outdoor market stall"), v("purchase-nofee-4", "Student buying textbooks at a campus bookstore"), v("purchase-nofee-5", "Young woman unboxing new sneakers on her bed"), v("purchase-nofee-6", "Young man paying for a skateboard at a skate shop"), v("purchase-nofee-7", "Friends picking out houseplants in a greenhouse garden centre"), v("purchase-nofee-8", "Young man buying a gaming headset at an electronics store")],
  },
  travelInsurance: {
    premium: [THEME_PHOTO.travelInsurance!, v("travelins-mid-3", "Couple collecting suitcases from an airport baggage carousel"), v("travelins-premium-3", "Couple on a cliffside hotel terrace at sunset"), v("travelins-premium-4", "Traveller stepping off a boat onto an island resort dock")],
    mid: [v("travelins-mid-1", "Family with kids rolling suitcases through an airport terminal"), v("travelins-mid-2", "Friends with backpacks on a sunny train station platform"), v("travelins-mid-3", "Couple collecting suitcases from an airport baggage carousel"), v("travelins-mid-4", "Couple pulling suitcases along a sunny seaside boardwalk"), THEME_PHOTO.travelInsurance!, v("travelins-mid-5", "Parents and toddler at an airport gate window watching a plane"), v("travelins-mid-6", "Friends hiking a mountain trail above a turquoise lake"), v("travelins-mid-7", "Couple with luggage on a sunny ferry deck")],
    nofee: [v("travelins-nofee-1", "Young traveller with a backpack looking up at a departures board"), v("travelins-nofee-2", "Student at an airport gate with a coffee, plane outside the window"), v("travelins-nofee-3", "Young backpacker reading a map on old-town square steps"), v("travelins-nofee-4", "Young woman dozing against an airplane window with headphones")],
  },
  carCover: {
    premium: [THEME_PHOTO.carCover!, v("car-mid-2", "Family loading bikes onto a rental SUV beside a lake cottage"), v("car-premium-2", "Couple driving a convertible along a coastal cliff road at golden hour")],
    mid: [v("car-mid-1", "Friends laughing in an open-top jeep on a coastal road"), v("car-mid-2", "Family loading bikes onto a rental SUV beside a lake cottage"), THEME_PHOTO.carCover!, v("car-mid-3", "Couple loading surfboards onto a rental van at the beach"), v("car-mid-4", "Family selfie beside a rental car at a desert canyon"), v("car-mid-5", "Family packing a rental minivan at a snowy chalet"), v("car-mid-6", "Couple driving a rental car through autumn countryside")],
    nofee: [v("car-nofee-1", "Young couple laughing in a compact car on a sunny city street"), v("car-nofee-2", "Traveller receiving car keys at a rental counter"), v("car-nofee-3", "Two friends road-tripping through countryside with a paper map"), v("car-nofee-4", "Young woman dropping rental keys into a return box"), v("car-nofee-5", "Two friends picking up a small rental car, keys held up"), v("car-nofee-6", "Young woman checking a rental car for scratches")],
  },
  phone: {
    premium: [THEME_PHOTO.phone!, v("phone-mid-1", "Young professional filming a selfie on a sunny rooftop terrace"), v("phone-premium-2", "Professional using a smartphone in a quiet modern lobby")],
    mid: [v("phone-mid-1", "Young professional filming a selfie on a sunny rooftop terrace"), THEME_PHOTO.phone!, v("phone-mid-2", "Woman video-calling family on a smartphone in a sunny kitchen"), v("phone-mid-3", "Man photographing a city skyline at sunset with his phone"), v("phone-mid-4", "Dad photographing his laughing kids at a park")],
    nofee: [v("phone-nofee-1", "Student texting on a sunny campus lawn"), v("phone-nofee-2", "Customer receiving a repaired phone at a small shop counter"), THEME_PHOTO.phone!, v("phone-nofee-3", "Friends taking a group selfie on a sunny beach"), v("phone-nofee-4", "Young person reading on a smartphone on a city bus")],
  },
  airline: {
    premium: [v("airline-premium-1", "Traveller relaxing with sparkling wine in a premium cabin seat"), THEME_PHOTO.airline!, v("airline-premium-2", "Traveller greeted at a quiet priority check-in desk")],
    mid: [v("airline-mid-1", "Family walking down a sunlit jet bridge to board a plane"), THEME_PHOTO.airline!, v("airline-mid-2", "Couple showing boarding passes at an airport gate"), v("airline-mid-3", "Family settling into airplane seats, child at the window"), v("airline-mid-4", "Traveller lifting a suitcase off the baggage belt")],
    nofee: [v("airline-nofee-1", "Young traveller at a gate window watching a plane at sunrise"), THEME_PHOTO.airline!, v("airline-nofee-2", "Student traveller walking through a sunlit terminal"), v("airline-nofee-3", "Traveller stowing a carry-on in an overhead bin")],
  },
  gas: {
    premium: [THEME_PHOTO.gas!, v("gas-mid-2", "Couple stretching beside their car at a mountain fuel stop"), v("gas-premium-2", "Man charging a premium electric sedan at a quiet charger at dusk")],
    mid: [v("gas-mid-1", "Family charging an electric SUV on a road trip, kids with snacks"), v("gas-mid-2", "Couple stretching beside their car at a mountain fuel stop"), THEME_PHOTO.gas!, v("gas-mid-3", "Dad filling up an SUV while kids wave from the back seat"), v("gas-mid-4", "Woman buying coffee at a gas station counter on a road trip")],
    nofee: [v("gas-nofee-1", "Young driver refuelling a car at a sunny gas station"), THEME_PHOTO.gas!, v("gas-nofee-2", "Young man plugging in a small electric car at a city charger at night"), v("gas-nofee-3", "Friends buying snacks at a gas station shop on a road trip")],
  },
  shopping: {
    premium: [THEME_PHOTO.shopping!, v("shopping-mid-1", "Friends trying on sunglasses in a colourful boutique"), v("shopping-premium-2", "Woman browsing an elegant minimalist boutique")],
    mid: [v("shopping-mid-1", "Friends trying on sunglasses in a colourful boutique"), THEME_PHOTO.shopping!, v("shopping-mid-2", "Mother and teenage daughter shopping for shoes"), v("shopping-mid-3", "Couple browsing a home decor store, holding up a cushion")],
    nofee: [v("shopping-nofee-1", "Two friends browsing jackets in a vintage thrift store"), v("shopping-nofee-2", "Young man carrying shopping bags through a bright mall"), THEME_PHOTO.shopping!, v("shopping-nofee-3", "Young woman paying by phone at an independent bookstore"), v("shopping-nofee-4", "Friends shopping at an outdoor street market stall")],
  },
  dining: {
    premium: [THEME_PHOTO.dining!, v("dining-mid-1", "Couple toasting at a sunny vineyard lunch"), v("dining-premium-2", "Chef presenting a dish to a couple at an elegant restaurant")],
    mid: [v("dining-mid-1", "Couple toasting at a sunny vineyard lunch"), v("dining-mid-2", "Family sharing dim sum at a busy restaurant"), THEME_PHOTO.dining!, v("dining-mid-3", "Couple having brunch on a sunny café patio")],
    nofee: [v("dining-nofee-1", "Friends sharing pizza at a neighbourhood pizzeria"), v("dining-nofee-2", "Courier handing a takeout bag to a smiling person at their door"), v("dining-nofee-3", "Friends eating tacos at a colourful food truck")],
  },
  entertainment: {
    premium: [v("entertainment-premium-2", "Couple in good seats at an elegant theatre"), THEME_PHOTO.entertainment!, v("entertainment-mid-1", "Friends cheering at an outdoor music festival under coloured lights")],
    mid: [v("entertainment-mid-1", "Friends cheering at an outdoor music festival under coloured lights"), v("entertainment-mid-2", "Family cheering at a hockey game"), v("entertainment-mid-3", "Family watching a movie under blankets at home"), THEME_PHOTO.entertainment!],
    nofee: [v("entertainment-nofee-1", "Friends sharing popcorn in red movie theatre seats"), v("entertainment-nofee-2", "Friends celebrating a strike at a bowling alley"), v("entertainment-mid-3", "Family watching a movie under blankets at home"), THEME_PHOTO.entertainment!],
  },
  grocery: {
    premium: [THEME_PHOTO.grocery!, v("grocery-mid-1", "Box of fresh vegetables delivered to a doorstep")],
    mid: [v("grocery-mid-1", "Box of fresh vegetables delivered to a doorstep"), THEME_PHOTO.grocery!],
    nofee: [v("grocery-nofee-1", "Young woman picking apples in a supermarket produce aisle"), THEME_PHOTO.grocery!],
  },
  lounge: {
    premium: [THEME_PHOTO.lounge!, v("lounge-mid-1", "Woman on her phone wheeling a carry-on through a bright airport lounge"), v("lounge-premium-2", "Man reading in a calm minimalist airport lounge")],
    mid: [v("lounge-mid-1", "Woman on her phone wheeling a carry-on through a bright airport lounge"), THEME_PHOTO.lounge!, v("lounge-mid-2", "Friends sharing snacks in a busy airport lounge")],
  },
  hotel: {
    premium: [THEME_PHOTO.hotel!, v("hotel-mid-1", "Couple checking in at an open-air tropical hotel lobby")],
    mid: [v("hotel-mid-1", "Couple checking in at an open-air tropical hotel lobby"), THEME_PHOTO.hotel!, v("hotel-mid-2", "Family checking into a bright city hotel")],
  },
  nexus: {
    premium: [THEME_PHOTO.nexus!],
    mid: [v("nexus-mid-1", "Parent and child walking quickly through an airport fast lane"), THEME_PHOTO.nexus!],
  },
  // Car-rental perks (discounts, status) and general travel perks reuse the travel
  // pools, ordered so the first pick differs from the coverage cards' first pick.
  car: {
    premium: [v("car-mid-2", "Family loading bikes onto a rental SUV beside a lake cottage"), THEME_PHOTO.car!, v("car-premium-2", "Couple driving a convertible along a coastal cliff road at golden hour")],
    mid: [v("car-nofee-2", "Traveller receiving car keys at a rental counter"), v("car-mid-1", "Friends laughing in an open-top jeep on a coastal road"), v("car-mid-2", "Family loading bikes onto a rental SUV beside a lake cottage"), v("car-mid-3", "Couple loading surfboards onto a rental van at the beach"), v("car-mid-4", "Family selfie beside a rental car at a desert canyon"), v("car-mid-5", "Family packing a rental minivan at a snowy chalet"), v("car-mid-6", "Couple driving a rental car through autumn countryside")],
    nofee: [v("car-nofee-2", "Traveller receiving car keys at a rental counter"), v("car-nofee-1", "Young couple laughing in a compact car on a sunny city street"), v("car-nofee-3", "Two friends road-tripping through countryside with a paper map"), v("car-nofee-4", "Young woman dropping rental keys into a return box"), v("car-nofee-5", "Two friends picking up a small rental car, keys held up"), v("car-nofee-6", "Young woman checking a rental car for scratches")],
  },
  travel: {
    premium: [v("travelcredit-mid-1", "Couple running hand in hand down a colourful old-town street"), v("airline-premium-1", "Traveller relaxing with sparkling wine in a premium cabin seat"), THEME_PHOTO.travel!, v("travel-premium-1", "Couple on a villa balcony over a calm turquoise bay")],
    mid: [v("travelins-mid-2", "Friends with backpacks on a sunny train station platform"), v("travelcredit-mid-1", "Couple running hand in hand down a colourful old-town street"), v("airline-mid-1", "Family walking down a sunlit jet bridge to board a plane"), THEME_PHOTO.travel!, v("travel-mid-1", "Friends with luggage outside a seaside train station"), v("travel-mid-2", "Family exploring an old-town market abroad")],
    nofee: [v("travelins-nofee-1", "Young traveller with a backpack looking up at a departures board"), v("airline-nofee-1", "Young traveller at a gate window watching a plane at sunrise"), THEME_PHOTO.travel!, v("travel-nofee-1", "Young backpacker photographing a colourful harbour town")],
  },
  travelCredit: {
    premium: [THEME_PHOTO.travelCredit!, v("travelcredit-mid-1", "Couple running hand in hand down a colourful old-town street")],
    mid: [v("travelcredit-mid-1", "Couple running hand in hand down a colourful old-town street"), THEME_PHOTO.travelCredit!],
  },
};

/** FNV-1a: small, stable string hash (same card id → same photo on every build). */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface CardPhotoContext {
  id: string;
  annualFee?: number | null;
}

/** Catalogue ids that differ from cards.ts ids (mirror of ID_ALIASES in cardDetail.ts). */
const STATIC_ID: Record<string, string> = { "Amex-cobalt": "cobalt" };

/**
 * Each card's position among its issuer's cards of the same tier. Cards from one
 * bank walk through a pool in order, so a photo can't repeat within that bank
 * until the pool is used up — the repetition people notice when comparing one
 * issuer's cards side by side.
 */
const ISSUER_SLOT = (() => {
  const groups = new Map<string, string[]>();
  for (const c of CARDS) {
    const key = `${c.issuer}|${tierFor(c.annualFee)}`;
    groups.set(key, [...(groups.get(key) ?? []), c.id]);
  }
  const slot = new Map<string, { issuer: string; index: number }>();
  for (const [key, ids] of groups) {
    ids.sort().forEach((id, index) => slot.set(id, { issuer: key, index }));
  }
  return slot;
})();

/** The card's tier pool first, then the other tiers' photos, without duplicates. */
function poolFor(theme: Theme, tier: CardTier): Photo[] {
  const tiers = VARIANTS[theme];
  const base = THEME_PHOTO[theme];
  if (!tiers) return base ? [base] : [];
  const order: CardTier[] = [tier, ...(["mid", "premium", "nofee"] as CardTier[]).filter((t) => t !== tier)];
  const seen = new Set<string>();
  return order.flatMap((t) => tiers[t] ?? []).filter((ph) => (seen.has(ph.src) ? false : (seen.add(ph.src), true)));
}

/**
 * The photo for one theme on one card, skipping any photo in `used` (already on
 * this page). Undefined when every photo in the pool is already used.
 */
export function photoFor(theme: Theme, card?: CardPhotoContext, used?: Set<string>): Photo | undefined {
  if (!card) return THEME_PHOTO[theme];
  const pool = poolFor(theme, tierFor(card.annualFee));
  if (!pool.length) return undefined;
  const slot = ISSUER_SLOT.get(STATIC_ID[card.id] ?? card.id);
  // Different themes start at different points so one card's photos don't all
  // come from the same end of their pools.
  const start = slot
    ? hash(`${slot.issuer}:${theme}`) + slot.index
    : hash(`${card.id}:${theme}`);
  for (let step = 0; step < pool.length; step++) {
    const photo = pool[(start + step) % pool.length];
    if (!used?.has(photo.src)) return photo;
  }
  return undefined;
}

/** Order matters: the first rule that matches wins. Insurance rules come first so
 *  "Flight Delay and Baggage Insurance" is coverage, not an airline perk. */
const RULES: [Theme, RegExp][] = [
  // Account features first, so add-ons like "credit protection insurance" or
  // "fraud alerts" never land in Protection or Entertainment.
  ["account", /fraud|\balerts?\b|identity|zero liability|id check|instal+ments?|payment plan|pay(?:smart| it)|selectpay|plan it|credit (?:protection|balance|coach|keeper|building)|balance (?:protection|insurance)|account (?:protection|management)|budgeting|budget control|financial insights|annual fee|additional card|supplementary|authori[sz]ed user|concierge|mobile (?:app|wallet)|card (?:management|controls)|virtual card|auto-?pay|card replacement|guaranteed approval|money transfer|disputes/i],
  ["phone", /mobile device|cell ?phone|smartphone|device (?:insurance|protection)/i],
  ["carCover", /(?:car|auto|vehicle) rental.*(?:insurance|coverage|collision|damage|theft)|(?:collision|loss) damage|rental (?:car|vehicle).*(?:insurance|coverage|damage|theft)|car-rental theft/i],
  ["travelInsurance", /emergency medical|travel medical|out-of-province|trip (?:cancel|interrupt)|flight delay|baggage|luggage|travel accident|common carrier|travel insurance|hotel.{0,20}burglary|(?:travel|trip).{0,20}(?:insurance|coverage)/i],
  ["purchase", /purchase (?:security|protection|assurance)|shopping (?:coverage|protection)|extended (?:warranty|protection)|warranty|buyer'?s assurance|price protection|return protection/i],
  ["lounge", /lounge|priority pass|dragonpass|plaza premium/i],
  ["nexus", /nexus|global entry/i],
  ["airline", /checked bag|first (?:checked )?bag|companion (?:voucher|fare|pass)|priority (?:boarding|check-?in|lane|security)|boarding|aeroplan|westjet|air canada|porter|airline|flight (?:credit|discount)|seat selection|upgrade/i],
  ["hotel", /hotel|marriott|hilton|bonvoy|fine hotels|resort|elite status/i],
  ["travelCredit", /travel credit|travel (?:booking|portal)|credit.{0,30}travel/i],
  ["car", /car rental|rental car|auto rental|\bavis\b|hertz|national car/i],
  ["dining", /dining|restaurant|skip|doordash|uber ?eats|food delivery|\bdine\b|takeout/i],
  ["grocery", /grocer|instacart|supermarket|pc optimum|loblaw|sobeys|safeway|save-on|food basics/i],
  ["gas", /\bfuel|\bgas\b|ev charg|journie|petro-canada|\bshell\b|\besso\b|chevron|roadside|auto club/i],
  ["entertainment", /disney|netflix|spotify|\bstream|presale|\btickets?\b|concert|entertainment|cineplex|\bmovie|front of the line|experiences|apple tv|\bcrave\b|\bmusic\b|\bevents?\b/i],
  ["rewards", /redemption|redeem|pay with points|points? never expire|no expiry|rewards? (?:program|structure|store)|earn (?:structure|boost)|\bearning\b|stacking|category optimi/i],
  ["travel", /travel|airport|flight|\btrip\b|vacation|expedia|foreign (?:transaction|exchange)|no fx|currency/i],
  ["shopping", /shop|retail|merchant offer|amex offers|cash ?back|amazon|discount|savings|offer/i],
];

const THEME_GROUP: Record<Theme, GroupKey> = {
  phone: "protection", travelInsurance: "protection", purchase: "protection", carCover: "protection",
  lounge: "travel", nexus: "travel", hotel: "travel", airline: "travel", travelCredit: "travel", car: "travel", travel: "travel",
  dining: "everyday", grocery: "everyday", gas: "everyday", entertainment: "everyday", shopping: "everyday",
  rewards: "extras", account: "extras",
};

const GROUP_COPY: Record<GroupKey, { title: string; subtitle: string }> = {
  travel: { title: "Travel perks", subtitle: "Extras for when you're on the move." },
  everyday: { title: "Everyday perks", subtitle: "Value on the things you buy week to week." },
  protection: { title: "Protection", subtitle: "Coverage that comes with the card. Certificate terms apply." },
  extras: { title: "Card extras", subtitle: "Account features and smaller perks." },
};

const GROUP_ORDER: GroupKey[] = ["travel", "everyday", "protection", "extras"];

export function themeFor(entry: Entry): Theme {
  const text = `${entry.title} ${entry.description ?? ""}`;
  // Title first: it is the most reliable signal; the description is the fallback.
  for (const [theme, re] of RULES) if (re.test(entry.title)) return theme;
  for (const [theme, re] of RULES) if (re.test(text)) return theme;
  return "account";
}

/** First sentence of the catalogue text, cut at a word if it runs long. */
export function firstSentence(text: string, max = 150): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const m = clean.match(/^.+?[.!?](?=\s+[A-Z(]|$)/);
  const s = (m ? m[0] : clean).trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}

function toItem(entry: Entry, photo?: Photo): ResolvedShowcaseItem {
  const description = (entry.description ?? "").trim();
  return {
    match: entry.title,
    headline: entry.title.trim(),
    summary: firstSentence(description),
    image: photo?.src,
    imageAlt: photo?.alt,
    details: [{ title: entry.title, description }],
  };
}

function dedupe(entries: Entry[]): Entry[] {
  const seen = new Set<string>();
  return entries.filter((e) => {
    const k = e.title.trim().toLowerCase();
    if (!e.title.trim() || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Benefits section: themed groups, one photo per theme, the rest compact. */
export function autoBenefitShowcase(
  benefits: Entry[],
  card?: CardPhotoContext,
  /** Photos already on the page; shared with autoCoverageShowcase so no photo repeats. */
  usedPhotos: Set<string> = new Set(),
): ResolvedShowcaseGroup[] {
  const buckets = new Map<GroupKey, { photo: ResolvedShowcaseItem[]; compact: ResolvedShowcaseItem[] }>();
  const usedThemes = new Set<Theme>();
  for (const entry of dedupe(benefits)) {
    const theme = themeFor(entry);
    const group = THEME_GROUP[theme];
    const bucket = buckets.get(group) ?? { photo: [], compact: [] };
    buckets.set(group, bucket);
    // One photo per theme per card, and never the same photo twice on a page.
    const photo = usedThemes.has(theme) ? undefined : photoFor(theme, card, usedPhotos);
    if (photo) {
      usedThemes.add(theme);
      usedPhotos.add(photo.src);
      bucket.photo.push(toItem(entry, photo));
    } else {
      bucket.compact.push(toItem(entry));
    }
  }
  return GROUP_ORDER.flatMap((key) => {
    const b = buckets.get(key);
    if (!b || (b.photo.length === 0 && b.compact.length === 0)) return [];
    return [{
      ...GROUP_COPY[key],
      variant: b.photo.length ? ("photo" as const) : ("compact" as const),
      items: b.photo.length ? b.photo : b.compact,
      extras: b.photo.length ? b.compact : [],
    }];
  });
}

const COVER_COPY: Partial<Record<Theme, string>> = {
  travelInsurance: "Travel coverage",
  carCover: "Car rental coverage",
  purchase: "Purchase coverage",
  phone: "Mobile device coverage",
};

function listTitles(titles: string[]): string {
  if (titles.length === 1) return titles[0];
  return `${titles.slice(0, -1).join(", ")} and ${titles[titles.length - 1]}`;
}

/** Insurance section: one photo card per kind of coverage, each listing its items. */
export function autoCoverageShowcase(
  insurance: Entry[],
  card?: CardPhotoContext,
  usedPhotos: Set<string> = new Set(),
): ResolvedShowcaseGroup[] {
  const byTheme = new Map<Theme, Entry[]>();
  for (const entry of dedupe(insurance)) {
    let theme = themeFor(entry);
    if (!COVER_COPY[theme]) theme = theme === "car" ? "carCover" : "travelInsurance";
    byTheme.set(theme, [...(byTheme.get(theme) ?? []), entry]);
  }
  const order: Theme[] = ["travelInsurance", "carCover", "purchase", "phone"];
  const items: ResolvedShowcaseItem[] = order.flatMap((theme) => {
    const entries = byTheme.get(theme);
    if (!entries?.length) return [];
    const photo = photoFor(theme, card, usedPhotos);
    if (photo) usedPhotos.add(photo.src);
    const titles = entries.map((e) => e.title.trim());
    return [{
      match: titles,
      headline: COVER_COPY[theme]!,
      summary: entries.length === 1
        ? firstSentence(entries[0].description ?? "") || titles[0]
        : `Includes ${listTitles(titles)}.`,
      image: photo?.src,
      imageAlt: photo?.alt,
      details: entries.map((e) => ({ title: e.title.trim(), description: (e.description ?? "").trim() })),
    }];
  });
  return items.length
    ? [{ title: "Coverage", subtitle: "", variant: "photo", items, extras: [] }]
    : [];
}
