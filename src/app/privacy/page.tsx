import type { Metadata } from "next";
import InfoPageLayout from "@/components/InfoPageLayout";
import CookiePreferencesButton from "@/components/CookiePreferencesButton";

export const metadata: Metadata = {
  title: "Privacy Statement | ClearFin",
  description:
    "How ClearFin collects, uses, protects, and manages personal information. ClearFin is built for Canada and handles data in line with Canadian privacy principles.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Statement | ClearFin",
    description:
      "How ClearFin collects, uses, protects, and manages personal information. ClearFin is built for Canada and handles data in line with Canadian privacy principles.",
    type: "website",
    locale: "en_CA",
    url: "https://www.clearfin.ca/privacy",
    siteName: "ClearFin",
  },
};

const privacySections = [
  {
    title: "Information We Collect",
    body: [
      "Contact details you choose to share, such as your name and email address when you join the waitlist, request early access, or book a card strategy call.",
      "Card comparison inputs you provide, such as spending categories, estimated monthly spend, preferred issuers, and reward preferences.",
      "If you accept analytics cookies, Google Analytics may collect website usage information such as pages visited, approximate location, browser type, device information, and interactions with the site.",
      "If you accept advertising cookies, Meta Pixel shares website visits and selected actions with Meta, such as viewing a card, completing the calculator, comparing cards, clicking Apply, or successfully joining the waitlist. Meta also receives browser and device information, IP address, page/referrer URLs, and cookie identifiers.",
      "If you accept advertising cookies, Fintel Connect, an affiliate network that pays ClearFin for some card referrals, receives page views and the address of the page you are on, and adds that page address to Fintel Connect links when you click them.",
      "If you accept analytics, ClearFin records which card you select when you follow an application link. This helps us measure whether our comparisons are useful.",
    ],
  },
  {
    title: "How We Use Information",
    body: [
      "To operate the website, waitlist, calculator, search, and card comparison features.",
      "To personalize educational card recommendations based on your stated shopping habits and spending categories.",
      "To respond to your requests, send product updates, and manage early access communications.",
      "To measure website performance, prevent misuse, debug errors, and improve ClearFin.",
      "With your advertising consent, to measure Facebook and Instagram campaign results and support ad optimization and advertising audiences.",
    ],
  },
  {
    title: "Where Information Is Stored",
    body: [
      "Waitlist emails and card click activity may be stored in ClearFin's Supabase-hosted database.",
      "Google processes analytics information on our behalf when you accept analytics cookies. Google's handling of that information is governed by its own privacy terms.",
      "Meta and Fintel Connect process advertising information under their own privacy terms; Meta may associate it with your Meta account. Information processed by our providers may be stored outside Canada.",
      "Access to ClearFin's stored records is limited to authorized systems and people who need it to operate the service.",
    ],
  },
  {
    title: "How We Share Information",
    body: [
      "We do not sell your personal information.",
      "We may share limited information with trusted service providers, including hosting, database, file storage, analytics, email, scheduling, and security providers that help us operate ClearFin.",
      "We may disclose information if required by law, to protect our rights, or to investigate security or fraud concerns.",
    ],
  },
  {
    title: "Your Choices",
    body: [
      "You can ask to access, correct, or delete personal information we hold about you, subject to legal and operational requirements.",
      "You can unsubscribe from non-essential emails using the link in those messages or by contacting us directly.",
      "You can choose not to provide optional calculator inputs, but some comparison features may be less useful without them.",
      "You can choose analytics and advertising separately in the cookie notice. Open Cookie preferences in the footer or below to change your choices at any time. Withdrawing analytics consent stops new Google Analytics events and ClearFin application click logging. Withdrawing advertising consent stops new Meta and Fintel Connect events and removes Meta's first-party advertising cookies from ClearFin; it does not retract information already sent.",
    ],
  },
  {
    title: "Security And Retention",
    body: [
      "We use reasonable administrative, technical, and organizational safeguards designed to protect personal information.",
      "ClearFin's current website does not ask you to upload credit card statements or provide full credit card numbers.",
      "No website, email, storage system, or internet transmission is completely secure, so please do not send sensitive financial information through website forms or email.",
      "We keep personal information only as long as reasonably necessary for the purposes described in this statement, unless a longer period is required or permitted by law.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <InfoPageLayout
      eyebrow="Privacy"
      title="Privacy"
      accent="statement"
      description="How ClearFin handles your information — what we collect, what we never collect, and the choices you control."
      meta="Last updated November 6, 2026"
    >
      <section className="info-section info-section-lead">
        <h2>Educational information only</h2>
        <p>
          ClearFin provides educational credit card comparison information. It is
          not financial, legal, tax, or investment advice. You should review card
          terms directly with the issuer and make decisions based on your own
          circumstances.
        </p>
      </section>

      {privacySections.map((section) => (
          <section className="info-section" key={section.title}>
            <h2>{section.title}</h2>
            <ul>
              {section.body.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <section className="info-section">
          <h2>ClearFin Ask (the card assistant)</h2>
          <p>
            When you use the card assistant, ClearFin stores the questions you
            send and the answers you receive, so we can understand what people
            need help with and improve the service. These records are deleted
            automatically after 7 days.
          </p>
          <p>
            Your browser is given a random identifier, kept in your browser&apos;s
            local storage, which counts how many questions you have asked. After
            the first 10 questions we ask for your email address before
            continuing. If you provide one, it is stored with your session and
            attached to the questions you have already asked, so we can follow up
            with you about them. We also store a one-way hashed version of your IP
            address to help prevent abuse; the address itself is never stored.
          </p>
          <p>
            Your questions are sent to OpenAI, which generates the answers on our
            behalf. Do not enter account numbers, passwords, or other sensitive
            personal information into the assistant. You can clear your browser&apos;s
            site data at any time to remove the identifier and stored email, or
            contact us to ask for your records to be deleted.
          </p>
        </section>

        <section className="info-section">
          <h2>Google Analytics</h2>
          <p>
            ClearFin uses Google Analytics only according to the choice saved
            in your browser. When analytics storage is declined, ClearFin
            tells Google that analytics storage is denied. When it is
            accepted, Google Analytics can use cookies and similar
            technologies to help us understand site traffic and page use.
            Learn more in{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google&apos;s privacy policy
            </a>
            .
          </p>
        </section>

        <section className="info-section">
          <h2>Meta Pixel, Fintel Connect and advertising choices</h2>
          <p>
            Meta Pixel loads only after you accept advertising cookies. Previous
            Google Analytics acceptance does not enable Meta Pixel. We disable
            automatic event collection and do not pass your email address,
            calculator answers, income, credit score, or spending amounts in our
            advertising events. An Apply click records an outbound action, not
            an approved application or a purchase.
          </p>
          <p>
            Learn more in <a href="https://www.facebook.com/privacy/policy/"
              target="_blank" rel="noopener noreferrer">Meta&apos;s privacy policy</a>.
          </p>
          <p>
            Fintel Connect&apos;s tracking script also loads only after you accept
            advertising cookies. It counts page views and adds the page address to
            Fintel Connect links, so the network can see which ClearFin page led to
            a click. Clicks on those links are tracked by Fintel Connect whether or
            not you accept, because the link itself goes through their servers.
          </p>
          <CookiePreferencesButton />
        </section>

        {/* FinlyWealth embeds experiment — remove with the embeds (see src/lib/finlyEmbeds.ts). */}
        <section className="info-section">
          <h2>FinlyWealth tools on ClearFin</h2>
          <p>
            Some ClearFin pages include calculators provided by FinlyWealth, our
            affiliate partner. These tools load from FinlyWealth&apos;s website
            inside a frame on our page, so what you enter in them and how you use
            them is handled by FinlyWealth, not ClearFin, under FinlyWealth&apos;s own
            privacy policy. FinlyWealth may also set its own cookies when the tool
            loads. If you open a card from one of these tools, you go to
            FinlyWealth&apos;s website, and FinlyWealth records that visit so ClearFin
            can be credited if you apply.
          </p>
          <p>
            Learn more in <a href="https://www.finlywealth.com/privacy-policy"
              target="_blank" rel="noopener noreferrer">FinlyWealth&apos;s privacy policy</a>.
          </p>
        </section>

        <section className="info-section">
          <h2>Canadian Privacy Rights</h2>
          <p>
            ClearFin is built for Canada. We aim to handle personal information in
            line with Canadian private-sector privacy principles, including limiting
            collection, identifying purposes, safeguarding information, and giving
            people a way to ask questions about their personal information.
          </p>
        </section>

        <section className="info-section">
          <h2>Contact</h2>
          <p>
            For privacy questions or requests, contact{" "}
            <a href="mailto:privacy@clearfin.ca">privacy@clearfin.ca</a>.
          </p>
        </section>
          </InfoPageLayout>
  );
}
