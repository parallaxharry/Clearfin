import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import TripPlanner from "@/components/coverage/TripPlanner";
import { getPlannerCards } from "@/lib/coveragePlanner";
import styles from "../../ToolSeoSupport.module.css";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Credit card travel insurance checker: will my card cover my trip? | ClearFin",
  description:
    "Enter your trip and your card to see how many days of emergency medical, and how much trip cancellation and interruption, your credit card's insurance certificate covers.",
  alternates: { canonical: "/coverage/trip-planner" },
  openGraph: {
    title: "Will my credit card cover my trip? | ClearFin",
    description: "Check a trip against your credit card's travel insurance certificate: days of medical coverage, cancellation, interruption and points bookings.",
    url: "https://www.clearfin.ca/coverage/trip-planner",
    siteName: "ClearFin",
    type: "website",
    locale: "en_CA",
  },
};

export default async function TripPlannerPage() {
  const cards = await getPlannerCards();
  return (
    <>
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Coverage checker", href: "/coverage" },
          { label: "Trip planner", href: "/coverage/trip-planner" },
        ]}
      />
      <div className="grain" />
      <Nav />

      <main>
        <TripPlanner cards={cards} gate />

        <div className={styles.support}>
          <div className={styles.grid}>
            <div>
              <p className={styles.eyebrow}>What the planner actually checks</p>
              <h2 className={styles.heading}>A credit card travel insurance checker that reads the certificate.</h2>
              <div className={styles.body}>
                <p>
                  ClearFin reads each card&rsquo;s certificate of insurance and records its exact numbers: how many days of
                  emergency medical it covers at each age, the trip cancellation and interruption limits per person and per trip,
                  and how the trip has to be paid. The planner applies those numbers to your trip.
                </p>
                <p>
                  Most cards cover only the first part of a long trip, and many cover fewer days, or none, from a certain age.
                  Some coverages need the whole trip charged to the card. A points booking follows each certificate&rsquo;s own rule,
                  and points from another program are often not covered.
                </p>
                <p>
                  The result is a reading of the certificate, not an insurance decision. The insurer decides each claim. Read the
                  certificate linked in your result, or call the number shown, before you rely on it.
                </p>
              </div>
            </div>

            <aside className={styles.aside}>
              <h2 className={styles.asideTitle}>What you&apos;ll need</h2>
              <div className={styles.asideItems}>
                <div>
                  <h3>Your trip dates</h3>
                  <p>The number of days away, counting the day you leave and the day you come home.</p>
                </div>
                <div>
                  <h3>Everyone&rsquo;s age</h3>
                  <p>Only the oldest traveller&rsquo;s age on the departure day. Coverage often drops at 65.</p>
                </div>
                <div>
                  <h3>How you paid</h3>
                  <p>On the card, with its points, with another program&rsquo;s points, or not booked yet. Nothing is stored or sent.</p>
                </div>
              </div>
            </aside>
          </div>

          <div className={styles.foot}>
            Something already went wrong on a trip? Use the <Link href="/coverage">coverage checker</Link> to see the conditions
            and how to claim. Choosing a card for travel? See the <Link href="/best-travel-credit-cards-canada">best travel credit cards in Canada</Link>.
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
