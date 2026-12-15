type ReviewAnswer = {
  title: string;
  description: string;
  lead: string;
  question: string;
  answer: string;
  source: string;
  related: string;
  linkText: string;
};

const td = "https://www.td.com/ca/en/personal-banking/products/credit-cards/";

export const reviewAnswers: Partial<Record<string, ReviewAnswer>> = {
  "cibc-costco": {
    title: "CIBC Costco Mastercard Canada | In-store vs. online rewards",
    description: "Compare cash back at Costco warehouses, Costco.ca and Costco Gas. See how a $500 purchase earns different amounts and how to redeem your certificate.",
    lead: "The CIBC Costco Mastercard earns 1% on regular warehouse shopping, 2% on eligible Costco.ca orders and 3% at Costco Gas, subject to spending limits.",
    question: "How much cash back does a $500 Costco purchase earn?",
    answer: "A $500 warehouse purchase earns $5. The same eligible purchase at Costco.ca earns $10 while you’re within the online bonus limit. Compare the delivered price first. A price difference of more than $5 would outweigh the extra cash back. CIBC issues an annual certificate you can redeem at a Canadian Costco warehouse.",
    source: "https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/costco-mastercard.html",
    related: "/blog/best-credit-card-for-costco-canada",
    linkText: "Compare cards for Costco shopping in Canada",
  },
  "td-aeroplan-privilege": {
    title: "TD Aeroplan Visa Infinite Privilege | Lounge access and fees",
    description: "Check which flights qualify for Maple Leaf Lounge access and compare the TD Aeroplan Visa Infinite Privilege with the standard Infinite card.",
    lead: "The main question for frequent flyers is how often they can use the lounge benefit. Start with the airline and terminal on your usual route.",
    question: "Which flights qualify for Maple Leaf Lounge access?",
    answer: "Primary and additional cardholders can visit eligible Maple Leaf Lounges in Canada and the U.S. before a same-day departure on a qualifying Air Canada or Star Alliance flight, subject to space. Check that your Aeroplan number is linked and that you can reach the lounge from your departure gate.",
    source: td + "aeroplan/aeroplan-visa-infinite-privilege-card",
    related: "/credit-cards/td-aeroplan",
    linkText: "Review the standard TD Aeroplan Visa Infinite",
  },
  "td-cashback-infinite": {
    title: "TD Cash Back Visa Infinite | 3% categories and annual fee",
    description: "See which groceries, transit fares and recurring bills earn 3% on the TD Cash Back Visa Infinite, with a monthly spending example and a no-fee comparison.",
    lead: "Eligible groceries, gas, EV charging, public transit, recurring bills and select streaming, gaming and media purchases earn 3% within TD’s limits. Other eligible purchases earn 1%.",
    question: "Does paying the same bill every month earn 3%?",
    answer: "For the recurring bill category, the merchant must charge your card automatically and the payment network must classify the transaction as recurring. Paying a bill manually each month doesn’t qualify on frequency alone. A qualifying $100 monthly bill earns $36 over a year at 3%, compared with $12 at 1%, before fees and within the category limit.",
    source: td + "cash-back/cash-back-visa-infinite-card",
    related: "/credit-cards/td-cashback-visa",
    linkText: "Compare the no-fee TD Cash Back Visa",
  },
  "desjardins-cash-world": {
    title: "Desjardins Cash Back World Elite Mastercard | Grocery limits",
    description: "See how the Desjardins Cash Back World Elite Mastercard grocery cap works, when you receive a statement credit and how to find the Odyssey version.",
    lead: "This is the Cash Back World Elite Mastercard. Desjardins automatically credits your account each time you accumulate $100 in cash back.",
    question: "What happens after $10,000 in eligible groceries?",
    answer: "The first $10,000 of eligible groceries each year earns 4%. Further grocery purchases earn 1%. At $12,000 a year in qualifying groceries, that works out to $400 on the first $10,000 and $20 on the remaining $2,000, for $420 before the annual fee.",
    source: "https://www.desjardins.com/en/credit-cards/cash-back-world-elite-mastercard.html",
    related: "/credit-cards/desjardins-odyssey-world",
    linkText: "Looking for the Desjardins Odyssey World Elite Mastercard?",
  },
  "td-emerald": {
    title: "TD Emerald Flex Rate Visa | Interest rate and card status",
    description: "TD has closed the Emerald Flex Rate Visa to new applicants. Existing cardholders can check how TD Prime and their account margin determine the interest rate.",
    lead: "TD no longer accepts new applications for the Emerald Flex Rate Visa. If you already have the card, your interest rate can change when TD Prime changes.",
    question: "How is my TD Emerald Flex Rate Visa interest rate calculated?",
    answer: "TD adds the interest margin assigned to your account to TD Prime. For example, if TD Prime rises by 0.25 percentage points and your margin stays the same, your annual rate also rises by 0.25 percentage points. Check your latest statement for the rate on your balance and your disclosure documents for the margin.",
    source: td + "low-rate/emerald-flex-rate-visa-card",
    related: "/compare-credit-cards-canada",
    linkText: "Compare other Canadian credit cards",
  },
};
