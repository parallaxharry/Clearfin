import type { Metadata } from "next";
import Link from "next/link";
import SeoLayout from "@/components/SeoLayout";
import TripPlanner from "@/components/coverage/TripPlanner";
import { getPlannerCards } from "@/lib/coveragePlanner";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Credit card travel insurance checker: will my card cover my trip? | ClearFin",
  description: "Enter your trip and your card to see how many days of emergency medical, and how much trip cancellation and interruption, your credit card's insurance certificate covers.",
  alternates: { canonical: "/coverage/trip-planner" },
};

export default async function TripPlannerPage() {
  const cards = await getPlannerCards();
  return (
    <SeoLayout
      eyebrow="ClearFin coverage checker"
      title="Will my credit card cover my trip?"
      subtitle="Enter your trip and your card. See how many days of emergency medical the certificate covers, how much of the trip cost cancellation and interruption cover, and which cards would cover all of it."
      breadcrumb={[
        { label: "Home", href: "/" },
        { label: "Coverage checker", href: "/coverage" },
        { label: "Trip planner", href: "/coverage/trip-planner" },
      ]}
      lastUpdated={new Date().toLocaleDateString("en-CA", { day: "numeric", month: "long", year: "numeric" })}
    >
      <h2>Check your trip</h2>
      <TripPlanner cards={cards} />

      <h2>How it works</h2>
      <p>
        ClearFin reads each card&rsquo;s insurance certificate and records its exact numbers: how many days of emergency
        medical coverage it gives at each age, the cancellation and interruption limits per person and per trip, and how the
        trip has to be paid. The planner applies those numbers to your trip. Your answers stay in your browser and are never
        sent anywhere.
      </p>
      <h2>What the planner checks</h2>
      <ul>
        <li><strong>Trip length and age.</strong> Most cards cover only the first part of a long trip, and many cover fewer days, or none, from a certain age.</li>
        <li><strong>How you paid.</strong> Some coverages need the whole trip on the card. Points bookings follow each certificate&rsquo;s own rule, and points from another program often aren&rsquo;t covered.</li>
        <li><strong>Trip cost and travellers.</strong> Cancellation and interruption pay up to a limit per person and a limit per trip.</li>
        <li><strong>Who is travelling.</strong> Card insurance usually covers only you, your spouse and your dependent children.</li>
      </ul>
      <p>
        Something already happened on your trip? <Link href="/coverage">Check the conditions and how to claim</Link>.
        The insurance certificate decides coverage: read it or call the insurer before you rely on this.
      </p>
    </SeoLayout>
  );
}
