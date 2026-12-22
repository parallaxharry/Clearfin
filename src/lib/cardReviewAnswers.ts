type ReviewAnswer = {
  title: string;
  description: string;
  lead: string;
  question: string;
  answer: string;
  details?: {
    limits?: string;
    feeComparison?: string;
    insuranceSummary?: { label: string; description: string };
    rewardLabel: string;
    rewards: string[];
    redemptions: string[];
    terms: string;
    summary: string;
    earning: string;
    audience: string;
    pros: string[];
    cons: string[];
  };
  application?: { question: string; answer: string; href: string; label: string };
  source: string;
  related: string;
  linkText: string;
};

const td = "https://www.td.com/ca/en/personal-banking/products/credit-cards/";

const avionUrl = "https://www.rbcroyalbank.com/credit-cards/travel/rbc-avion-visa-infinite";
const avionTravel = "For eligible travel booked through Avion Rewards, 100 points can cover $1. At that rate, 10,000 points cover $100. Other redemptions can give a different value.";

export const reviewAnswers: Partial<Record<string, ReviewAnswer>> = {
  "rbc-avion": {
    title: "RBC Avion Visa Infinite Review | Is the $120 Fee Worth It?",
    description: "Compare RBC Avion Visa Infinite with Privilege. See what $2,000 a month earns, how travel redemptions work and whether the card makes sense if you rarely fly.",
    lead: "The RBC Avion Visa Infinite costs $120 a year. It earns 1.25 Avion points per dollar on eligible travel and 1 point per dollar on other eligible purchases. Privilege charges $279 more each year for a higher everyday earn rate and airport perks.",
    question: "Is RBC Avion Visa Infinite worth it if you rarely travel?",
    answer: "If you spend $2,000 a month on non-travel purchases, you earn 24,000 points a year before bonuses. At 100 points per dollar of eligible travel, that’s $240, or $120 after the fee. A no-fee card earning 1% cash back on the same purchases would return $240. If you prefer gift cards or merchandise, check how much your points buy before renewing.",
    source: avionUrl + ".html",
    related: "/credit-cards/rbc-avion-privilege",
    linkText: "See how Avion Infinite Privilege lounge visits work",
    details: {
      rewardLabel: "Avion points",
      rewards: ["1.25 points per $1 on eligible travel purchases", "1 point per $1 on other qualifying purchases"],
      limits: "The extra 25% in points applies to qualifying travel. The examples below exclude welcome offers and partner bonuses.",
      redemptions: [avionTravel, "For a flight, compare the cash fare with the points required under the Air Travel Redemption Schedule. Include taxes, fees and any amount above the ticket price limit for your route."],
      terms: avionUrl + ".html",
      summary: "Start with the trips you already take. A hotel stay or car rental can give you a way to use points even if you rarely fly.",
      earning: "On $20,000 in everyday purchases and $4,000 in eligible travel, you earn 20,000 plus 5,000 points. At one cent per point for eligible travel, that’s $250, leaving $130 after the fee.",
      feeComparison: "At that redemption value, both Avion cards earn the same $50 on the $4,000 travel portion. Upgrading adds $50 in points on the other $20,000, leaving $229 of the higher fee to justify with benefits.",
      audience: "If you already have lounge access or rarely use an airport lounge, the lower annual fee makes Infinite easier to justify than Privilege.",
      pros: ["Same earn rate as Privilege on eligible travel", "Lower annual fee and income requirement", "Travel redemptions include hotels and car rentals"],
      cons: ["Only 1 point per dollar on ordinary non-travel purchases", "The annual fee reduces the value of everyday rewards", "Redemption values vary by option"],
    },
  },
  "rbc-avion-privilege": {
    title: "RBC Avion Visa Infinite Privilege Review | Lounges & Insurance",
    description: "See how six RBC Avion lounge visits work with guests, when phone insurance applies and whether Privilege is worth $279 more per year than Infinite.",
    lead: "The RBC Avion Visa Infinite Privilege costs $399 per year and earns 1.25 points per dollar on qualifying purchases. It includes six airport lounge visits per membership year after enrolment in Visa Airport Companion.",
    question: "Can I bring a guest into the airport lounge with RBC Avion Privilege?",
    answer: "Yes. At a participating lounge, you and one guest use two of your six complimentary visits. Visit together on the outbound and return trips and you’ll have two visits left. Enrol through Visa Airport Companion before travelling and check which lounges are accessible from your terminal.",
    source: avionUrl + "-privilege.html",
    related: "/credit-cards/rbc-avion",
    linkText: "Compare the $120 RBC Avion Visa Infinite",
    details: {
      rewardLabel: "Avion points",
      rewards: ["1.25 points per $1 on qualifying travel and everyday purchases"],
      limits: "Privilege earns an extra quarter point per dollar over Infinite on ordinary non-travel purchases. Both earn the same base travel rate.",
      redemptions: [avionTravel, "If you fly in business or first class, compare the premium airfare redemption option with the cash cost of the same itinerary, including taxes and fees."],
      terms: avionUrl + "-privilege.html",
      summary: "With $20,000 of everyday spending and $4,000 of eligible travel, Privilege earns 30,000 points. Infinite earns 25,000. At one cent per point, that difference covers $50 of the $279 annual fee gap.",
      earning: "At $30 of personal value per lounge visit, all six visits add $180. Together with $50 in extra points, that leaves $49 of the upgrade cost uncovered. Count only visits you would otherwise pay for.",
      feeComparison: "With that spending mix and no other extra benefits, you would need to value each of six visits at about $38.17 to break even. This comparison excludes introductory bonuses, extra cards and interest.",
      audience: "Consider Privilege if you meet the income requirement, regularly use participating lounges and can use its other airport benefits. Check your usual terminal before upgrading.",
      pros: ["Six lounge visits that can be shared with accompanying guests", "Same earn rate across qualifying purchases", "Mobile device and travel coverage subject to certificate terms"],
      cons: ["$279 more per year than Infinite", "Guests draw from the same lounge allowance", "No additional base points on eligible travel compared with Infinite"],
    },
  },
  "mbna-amazon": {
    title: "Amazon.ca Rewards Mastercard Review Canada | Prime vs Non-Prime",
    description: "Is the Amazon credit card worth it in Canada? Compare MBNA rewards on $300 a month with and without Prime, the 5% welcome offer and $20 gift card payouts.",
    lead: "MBNA’s Amazon.ca Rewards Mastercard has no annual fee. After the welcome offer, eligible Amazon.ca purchases earn 2.5% back with an eligible Prime membership or 1.5% without one. You receive Amazon.ca gift cards.",
    question: "Is the Amazon credit card worth it without Prime?",
    answer: "At $300 a month on Amazon.ca, you earn $54 in reward value over a regular year without Prime. A card that pays 2% on the same purchases would earn $72. If you already have eligible Prime, the Amazon card earns $90, putting it $18 ahead. If you join Prime just for the higher rate, the extra rewards cover only $36 of membership costs per year. These examples exclude the welcome offer and assume you pay in full.",
    source: "https://www.mbna.ca/en/credit-cards/retail-store/amazon-rewards-mastercard",
    related: "/blog/best-credit-card-for-amazon-canada",
    linkText: "Compare other credit cards for Amazon.ca purchases",
    details: {
      rewardLabel: "Amazon.ca gift cards",
      rewards: [
        "For the first six months after account opening, the welcome offer pays 5% on up to $3,000 combined in eligible Amazon.ca, Canadian Whole Foods Market, grocery and restaurant purchases. This replaces the regular rate.",
        "After the offer, eligible Amazon.ca and Canadian Whole Foods Market purchases earn 2.5% with eligible Prime or 1.5% without it. The Prime status of the linked Amazon.ca account matters.",
        "Eligible foreign currency purchases earn 2.5% with eligible Prime or 1% without it. The foreign transaction fee still applies.",
        "Other eligible purchases earn 1%. Ordinary grocery stores and restaurants return to this rate after the offer.",
      ],
      redemptions: [
        "At the end of each statement period, every 2,000 points automatically converts to a $20 gift card on your linked Amazon.ca account. You cannot take the rewards as a statement credit.",
        "Starting from zero, $90 of reward value means $80 in gift cards and 1,000 points left. At $54, you receive $40 in gift cards and keep 1,400 points. This assumes the account stays open and in good standing with no returns or other purchases.",
      ],
      terms: "https://www.mbna.ca/content/dam/mbna/document/pdf/credit-cards/amazon-rewards-terms-and-conditions-en.pdf",
      summary: "What changes in year one? At $300 a month in eligible Amazon.ca orders, the first six months earn $90 at 5%. The next six earn $45 with eligible Prime or $27 without it. That’s $135 or $117 in total reward value before any Prime subscription cost.",
      earning: "The $3,000 welcome spending limit is shared across eligible categories. Spending the full amount within six months earns $150 in total reward value on those purchases. Eligible grocery and restaurant spending can use up the limit before your next Amazon order.",
      audience: "Regular Amazon.ca shoppers who use gift cards and already have Prime get the most out of the higher rate. If you would join solely for rewards, multiply the annual membership cost including tax by 100 to find your break-even spending at the extra one percentage point.",
      pros: ["No annual card fee", "Prime is optional", "Automatic redemption for regular Amazon.ca shoppers"],
      cons: ["Rewards are tied to Amazon.ca", "Small balances wait until the next 2,000-point threshold", "The welcome grocery and dining rates are temporary"],
    },
  },
  "pc-world-elite": {
    title: "PC World Elite Mastercard | Income, Fees & Grocery Points",
    description: "Check the PC World Elite Mastercard income requirements, see where you earn PC Optimum points and compare grocery rewards after fees with PC Insiders.",
    lead: "The PC Financial World Elite Mastercard has no annual fee and earns 3% back in PC Optimum points on eligible purchases at participating grocery stores. The minimum annual income is $80,000 personal or $150,000 household. PC Financial decides which tier you qualify for.",
    question: "When does PC Insiders World Elite pay for itself?",
    answer: "For in-store groceries alone, the two cards tie at $1,000 a month. PC Insiders earns 4% instead of 3%, so an extra 1% on $12,000 covers its regular $120 annual fee. If the included PC Express Pass saves you $60 a year in fees you would actually pay, the threshold falls to $500 a month. This assumes you redeem points for groceries and excludes pickup bonuses, promotions and other spending.",
    related: "/credit-cards/pc-insiders",
    linkText: "Check PC Insiders World Elite benefits and fees",
    source: "https://www.pcfinancial.ca/en/credit-cards/world-elite/",
  },
  "td-platinum-travel": {
    title: "TD Platinum Travel Visa Review | Compare TD Travel Cards",
    description: "Compare TD Platinum Travel Visa with TD Rewards Visa and First Class Travel. Check the $89 fee, Expedia for TD earnings and when Aeroplan may fit.",
    lead: "The TD Platinum Travel Visa costs $89 a year and earns 6 TD Rewards Points per dollar on eligible Expedia for TD bookings. It sits between the no-fee TD Rewards Visa and First Class Travel.",
    question: "Is TD Platinum Travel worth $89 a year?",
    answer: "A $1,000 eligible booking through Expedia for TD earns 6,000 TD Rewards Points on Platinum. To justify the fee, count only the extra value over your no-fee alternative. If the extra points are worth $40 to you over a year, you still need $49 in benefits you would otherwise pay for to break even.",
    related: "/best-travel-credit-cards-canada",
    linkText: "Compare travel credit cards across Canadian banks",
    source: td + "travel-rewards/platinum-travel-visa-card",
  },
  "triangle": {
    title: "Canadian Tire Triangle Mastercard | Rewards & How to Apply",
    description: "See where the no-fee Triangle Mastercard earns 4% in CT Money, which groceries qualify for 1.5% and how to apply through Canadian Tire Bank.",
    lead: "The Triangle Mastercard from Canadian Tire Bank has no annual fee. It earns 4% in Canadian Tire Money on eligible purchases at Canadian Tire and participating partner stores. You redeem CT Money at participating retailers.",
    question: "How much CT Money would I earn in a typical month?",
    answer: "A $200 eligible pre-tax Canadian Tire purchase earns $8 in CT Money. Add $400 in eligible groceries at 1.5% and 60 litres at a participating Gas+ station at 5¢ per litre. That brings the total to $17. The grocery rate applies to the first $12,000 a year and excludes Costco and Walmart.",
    application: {
      question: "How do I apply for the Canadian Tire Triangle Mastercard?",
      answer: "Choose the standard Triangle Mastercard on Canadian Tire Bank’s comparison page and follow its application link. Check that the form names the standard card. The World Elite version has a separate income requirement. Applicants must be Canadian residents who have reached the age of majority where they live. Approval is up to the bank.",
      href: "/best-no-fee-credit-cards-canada",
      label: "Compare cards with no annual fee",
    },
    source: "https://triangle.canadiantire.ca/mastercard",
    related: "/credit-cards/triangle-world-elite",
    linkText: "Compare World Elite grocery rewards and income requirements",
  },
  "triangle-world-elite": {
    title: "Triangle World Elite Mastercard | Income & Grocery Rewards",
    description: "Check the $80,000 personal or $150,000 household income requirement, compare grocery rewards and find Canadian Tire Bank’s World Elite application.",
    lead: "Canadian Tire Bank accepts Triangle World Elite Mastercard applications online. You must be a Canadian resident of legal age with at least $80,000 in annual personal income or $150,000 in household income. Approval is subject to a credit assessment.",
    question: "How much more does World Elite earn on groceries?",
    answer: "At $400 a month in eligible groceries, World Elite earns $144 a year in CT Money at 3%. The standard Triangle Mastercard earns $72 at 1.5%. Both grocery rates apply to the first $12,000 a year and exclude Costco and Walmart. Both cards have no annual fee. World Elite also includes a roadside assistance plan, so check coverage before paying for a separate membership.",
    application: {
      question: "How do I apply for Triangle World Elite online?",
      answer: "Select Triangle World Elite Mastercard on Canadian Tire Bank’s comparison page. Check the card name before starting the application. If your personal income is below $80,000, check whether your household meets the $150,000 threshold. Meeting either threshold does not guarantee approval.",
      href: "/best-grocery-credit-cards-canada",
      label: "Compare grocery rewards at your usual stores",
    },
    source: "https://triangle.canadiantire.ca/mastercard",
    related: "/credit-cards/triangle",
    linkText: "Review the standard Canadian Tire Triangle Mastercard",
  },
  "cibc-costco": {
    title: "CIBC Costco Mastercard Review | Cash Back, Gas & Fees",
    description: "No annual card fee; paid Costco membership required. Compare 1% in warehouses, 2% at Costco.ca and 3% at Costco Gas, caps and annual certificate.",
    lead: "The CIBC Costco Mastercard has no annual card fee, but requires a paid Costco membership. It earns 1% in Canadian Costco warehouses, 2% on the first $8,000 spent at Costco.ca each year and 3% at Costco Gas in Canada within a shared $5,000 annual fuel and charging limit.",
    question: "Is the CIBC Costco Mastercard worth it for warehouse shopping?",
    answer: "If you mostly shop in the warehouse, a Mastercard earning more than 1% there can pay more. A $500 warehouse purchase earns $5 with CIBC versus $7.50 at 1.5%. A $500 Costco.ca order earns $10 within the online limit. Check the delivered price before ordering online for the extra $5.",
    details: {
      rewardLabel: "Annual Costco certificate",
      rewards: [
        "3% at eligible restaurants",
        "3% at Costco Gas in Canada and 2% at other eligible gas stations and EV charging stations, up to a shared annual limit",
        "2% at Costco.ca up to a separate annual limit",
        "1% on regular Costco warehouse shopping and other eligible purchases",
      ],
      limits: "Gas and eligible EV charging share the first $5,000 in net purchases each calendar year. Costco.ca has its own $8,000 limit. After each limit, that category earns 1% for the rest of the year. Both reset January 1.",
      redemptions: [
        "CIBC issues a cash back gift certificate in January. To keep the year’s rewards, the account must be open and in good standing and the primary cardholder’s Costco membership active on December 31.",
        "Show the certificate in the CIBC app or bring a printed copy to a Canadian Costco warehouse. You cannot apply it directly to your credit card balance.",
      ],
      terms: "https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/all-credit-cards/costco/documents/cibc-costco-evc-station-guide-en.pdf",
      summary: "Suppose you spend $500 in the warehouse, $100 at Costco.ca and $200 at Costco Gas every month. Over a year, that earns $60 in store, $24 online and $72 at the pump. That’s $156 with CIBC versus $144 at a flat 1.5% on the same $9,600. This assumes eligible purchases, payment in full and no welcome offers or membership rewards.",
      earning: "If you spend $6,000 a year at Costco Gas in Canada and buy no other fuel or charging, the first $5,000 earns $150 and the remaining $1,000 earns $10. That’s $160 in total. Your Costco.ca limit is still untouched.",
      audience: "For an existing Costco member who fills up there regularly, the gas rewards can make up for the lower warehouse rate. If you spend $500 a month only in warehouses, a 1.5% card earns $90 a year compared with $60 from CIBC.",
      pros: ["No annual credit card fee", "3% on eligible dining", "Fuel purchases leave the Costco.ca bonus limit intact"],
      cons: ["A paid Costco membership is required", "Regular warehouse purchases earn 1%", "Rewards arrive once a year as a warehouse certificate"],
    },
    source: "https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/costco-mastercard.html",
    related: "/blog/best-credit-card-for-costco-canada",
    linkText: "Compare cards for Costco shopping in Canada",
  },
  "td-aeroplan-privilege": {
    title: "TD Aeroplan Visa Infinite Privilege vs Infinite | Fees & Benefits",
    description: "Compare TD Aeroplan Visa Infinite Privilege and Infinite. See which card covers bags, who gets lounge access and how the January 2027 fees change the math.",
    lead: "Both TD Aeroplan Visa Infinite cards cover a first checked bag on eligible Air Canada trips. Privilege adds Maple Leaf Lounge access and priority airport services. In December 2026, the annual fee is $599 for Privilege and $139 for Infinite.",
    question: "Is TD Aeroplan Visa Infinite Privilege worth the extra annual fee?",
    answer: "At December 2026 rates, Privilege costs $460 more per year. If you mainly want a free checked bag, start with the standard Infinite. Both cards cover the cardholder and up to eight companions on the same booking when checking in with Air Canada for an eligible Air Canada flight. A fare that already includes a bag gets no extra allowance. Choose Privilege if you can use enough additional perks to cover the fee difference.",
    details: {
      rewardLabel: "Aeroplan",
      rewards: [
        "2 Aeroplan points per $1 on eligible purchases made directly with Air Canada",
        "1.5 points per $1 on eligible gas, EV charging, groceries, travel, transit and dining",
        "1.25 points per $1 on other eligible purchases",
      ],
      limits: "The 2 and 1.5 point rates share a $100,000 annual purchase limit. After that, the base rate of 1.25 points per $1 applies to those purchases.",
      redemptions: [
        "Compare the cash fare with the points plus taxes and fees for the same itinerary. Award prices and partner availability vary.",
        "For example, replacing a $400 fare with 25,000 points plus $75 saves $325. That works out to 1.3 cents per point for this trip.",
      ],
      terms: td + "aeroplan/aeroplan-visa-infinite-privilege-card",
      summary: "Think about your last few flights. If your departure terminal had no eligible lounge or your status already gave you access, count zero extra value for that visit.",
      earning: "A $1,000 eligible ticket bought directly from Air Canada earns 2,000 points within the annual limit. The same amount spent through an eligible travel agency earns 1,500 points at the travel rate.",
      audience: "Frequent Air Canada travellers who use priority services and eligible lounges have the strongest case for Privilege. If you travel once or twice a year, price the standard Infinite first.",
      pros: ["Eligible Maple Leaf Lounge and Air Canada Café access", "Priority airport services on qualifying flights", "Higher earn rate on direct Air Canada purchases"],
      cons: ["High annual fee and income requirements", "The standard Infinite also includes the first checked bag benefit", "Lounge access depends on the itinerary, terminal and available space"],
    },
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
    title: "Desjardins World Elite Mastercard | Cash Back vs Odyssey",
    description: "Compare Desjardins Cash Back World Elite, Odyssey and Cash Back Visa. See what $500 a month in groceries earns after fees and when the 4% rate drops.",
    lead: "The Desjardins Cash Back World Elite Mastercard costs $100 a year and earns 4% on the first $10,000 of eligible groceries each calendar year. The $130 Odyssey World Elite earns BONUSDOLLARS and offers longer travel insurance.",
    question: "Is the $100 annual fee worth it for groceries?",
    answer: "At $500 a month in eligible groceries, you earn $240 a year, or $140 after the fee. The no-fee Desjardins Cash Back Visa earns $30 on the same $6,000 at its regular 0.5% rate. That puts the World Elite $110 ahead, assuming you pay in full and use each card only for regular grocery purchases.",
    details: {
      rewardLabel: "Cash back",
      rewards: [
        "4% on the first $10,000 of eligible groceries each calendar year",
        "3% on the first $6,000 of eligible restaurant purchases each calendar year",
        "3% on eligible entertainment and alternative transportation, including movie theatres, public transit and taxis",
        "1% on other eligible purchases and on spending above each category limit",
      ],
      limits: "Groceries and restaurants have separate limits that reset January 1. Spending $12,000 on eligible groceries earns $400 on the first $10,000 and $20 on the rest. That’s $420 earned, or $320 after the annual fee.",
      redemptions: [
        "Desjardins automatically credits your account whenever you accumulate $100 in cash back.",
        "Starting from zero, $500 a month in eligible groceries earns $20 a month. With no other purchases or returns, you reach your first credit in month five. Rewards below the next threshold are still pending.",
      ],
      terms: "https://www.desjardins.com/content/dam/pdf/en/personal/credit-cards/cash-back-world-elite-rules.pdf",
      insuranceSummary: {
        label: "Trips up to 3 days",
        description: "Travel insurance covers eligible trips of up to three days. For longer trips, Desjardins requires an extension for the full trip. Separate rental vehicle coverage has its own terms.",
      },
      summary: "Your grocery bill matters more than the advertised maximum. At $200 a month, the World Elite earns $96 a year before its $100 fee. The no-fee Visa earns $12 on those same purchases, leaving you $16 better off with Visa.",
      earning: "Mastercard classifies the merchant, not the items in your basket. A $100 food purchase at a qualifying supermarket earns $4 within the cap. If another retailer is coded as a general store, the same basket earns $1 at the base rate.",
      feeComparison: "Compared with the no-fee Cash Back Visa, the extra 3.5 percentage points on groceries cover the $100 fee at about $238.10 a month. If your current no-fee card earns 2% on groceries, the threshold rises to about $416.67 a month. Both examples assume the full rates apply and exclude other spending.",
      audience: "Consider Cash Back World Elite if your regular grocery stores qualify and you prefer automatic credits. For longer trips, compare the Odyssey policy before choosing based on rewards alone.",
      pros: ["Separate grocery and restaurant limits", "3% on eligible transit and entertainment", "Automatic $100 account credits"],
      cons: ["The $100 fee can outweigh rewards at lower spending levels", "Grocery and restaurant rates fall to 1% after their limits", "Included travel insurance is limited to trips of up to three days"],
    },
    source: "https://www.desjardins.com/en/credit-cards/cash-back-world-elite-mastercard.html",
    related: "/credit-cards/desjardins-cashback-visa",
    linkText: "Review the no-fee Desjardins Cash Back Visa",
  },
  "td-emerald": {
    title: "TD Emerald Flex Rate Visa | Closed to New Applicants",
    description: "TD Emerald Flex Rate Visa is closed to new applicants. Find your rate, see how TD Prime affects a $3,000 balance and check which benefits are included.",
    lead: "TD no longer accepts applications for the TD Emerald Flex Rate Visa. If you have the card, your variable annual interest rate is TD Prime plus the margin TD assigned to your account.",
    question: "Where can I find my TD Emerald Flex Rate Visa interest rate?",
    answer: "Start with your latest credit card statement for the rate that applied during that period. Your original disclosure statement shows your starting terms. Check for later letters from TD about your margin. TD can change that margin with written notice, while TD Prime can change without advance notice.",
    source: td + "low-rate/emerald-flex-rate-visa-card",
    related: "/blog/credit-card-interest-rates-canada",
    linkText: "See how credit card interest works in Canada",
  },
};
