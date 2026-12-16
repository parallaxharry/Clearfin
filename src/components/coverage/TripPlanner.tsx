"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import TrackedApplyLink from "@/components/TrackedApplyLink";
import {
  COPY, planTrip, recommendTrip, situationBySlug, tripHeadline,
  type LabelValue, type LimitResult, type PaidWith, type PaymentCheck, type TripInput,
} from "@/lib/coverageModel";
import type { PlannerCard } from "@/lib/coveragePlanner";
import styles from "./coverage.module.css";

/*
 * Trip planner: how much of one trip a card's certificate covers.
 * Everything runs in the browser; answers are never stored or sent.
 */

const PAID: { value: PaidWith; label: string }[] = [
  { value: "card", label: "All on this card" },
  { value: "own-points", label: "This card's points, taxes on the card" },
  { value: "own-points-only", label: "This card's points only, nothing on the card" },
  { value: "other-points", label: "Points from another program (including points moved to an airline or hotel program)" },
  { value: "partly", label: "Partly on this card" },
  { value: "other", label: "Not on this card" },
  { value: "not-booked", label: "Not booked yet" },
];

const money = (n: number) => `$${n.toLocaleString("en-CA")}`;
const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

function Phone({ phone }: { phone?: LabelValue }) {
  if (!phone) return null;
  return <> Call {phone.label}: <a href={`tel:${phone.value.replace(/[^+\d]/g, "")}`}>{phone.value}</a>.</>;
}

const TONE: Record<string, string> = {
  covered: styles.tOk, partly: styles.tPart, check: styles.tCheck, "needs-cost": styles.tCheck,
  "not-covered": styles.tNo, "not-included": styles.tNo, "payment-not-met": styles.tNo,
};
const LABEL: Record<string, string> = {
  covered: "Covered by the certificate", partly: "Partly covered", check: COPY.check, "needs-cost": "Enter the trip cost",
  "not-covered": "Not covered", "not-included": "Not included", "payment-not-met": "Payment terms not met",
};

function limitText(r: LimitResult, cost: number, travellers: number) {
  switch (r.status) {
    case "covered": return `Up to ${money(r.amountCovered)}, the whole prepaid cost, for ${travellers} traveller${travellers > 1 ? "s" : ""}.`;
    case "partly": return `Up to ${money(r.amountCovered)} of ${money(cost)}. ${money(r.shortBy)} isn't covered.`;
    case "check": return `Up to ${money(r.amountCovered)} if the payment terms are met. The certificate's payment rule needs checking for how you paid.`;
    case "needs-cost": return "Enter the prepaid, non-refundable trip cost to see the amount.";
    case "payment-not-met": return "The way you paid doesn't meet this coverage's payment terms.";
    default: return "This card's certificate doesn't include it.";
  }
}

const OTHER_LABEL: Record<PaymentCheck, string> = { met: "Included", "not-met": "Payment terms not met", check: COPY.check };

export default function TripPlanner({ cards, initialSlug, compact = false }: { cards: PlannerCard[]; initialSlug?: string; compact?: boolean }) {
  const id = useId();
  const [slug, setSlug] = useState(initialSlug ?? "");
  const [paidWith, setPaidWith] = useState<PaidWith>("card");
  const [cost, setCost] = useState("");
  const [travellers, setTravellers] = useState("1");
  const [allFamily, setAllFamily] = useState(true);
  const [days, setDays] = useState("");
  const [age, setAge] = useState("");

  const card = cards.find((c) => c.slug === slug);
  const nDays = num(days);
  const nAge = num(age);
  const ready = card && nDays > 0 && nAge >= 0;
  const input: TripInput = {
    paidWith, cost: num(cost) > 0 ? num(cost) : 0, travellers: Math.max(1, Math.floor(num(travellers) || 1)),
    allFamily, days: nDays, oldestAge: nAge,
  };
  const result = ready && !card.stale ? planTrip(card.trip, input) : null;
  const recs = result ? recommendTrip(cards, card!.slug, input) : null;

  const med = card?.trip.medical;
  const band = med && result ? med.daysByAge.find((b) => nAge <= b.maxAge) : undefined;

  return (
    <div className={styles.flow}>
      <form className={styles.planForm} onSubmit={(e) => e.preventDefault()} aria-label="Trip details">
        {compact && card ? null : (
          <label className={styles.field}>
            <span>Card</span>
            <select value={slug} onChange={(e) => setSlug(e.target.value)}>
              <option value="">Pick your card</option>
              {cards.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
        )}
        <fieldset className={styles.field}>
          <legend>How did you pay for the trip?</legend>
          <div className={styles.radios}>
            {PAID.map((p) => (
              <label key={p.value} className={paidWith === p.value ? `${styles.radio} ${styles.radioOn}` : styles.radio}>
                <input type="radio" name={`${id}-paid`} value={p.value} checked={paidWith === p.value} onChange={() => setPaidWith(p.value)} />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.fieldRow}>
          <label className={styles.field}>
            <span>Trip length (days, including departure day)</span>
            <input type="number" inputMode="numeric" min={1} value={days} onChange={(e) => setDays(e.target.value)} placeholder="e.g. 21" />
          </label>
          <label className={styles.field}>
            <span>Oldest traveller&rsquo;s age on departure</span>
            <input type="number" inputMode="numeric" min={0} value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g. 45" />
          </label>
        </div>
        <div className={styles.fieldRow}>
          <label className={styles.field}>
            <span>Prepaid, non-refundable trip cost incl. taxes ($)</span>
            <input type="number" inputMode="decimal" min={0} value={cost} onChange={(e) => setCost(e.target.value)} placeholder="e.g. 3000" />
          </label>
          <label className={styles.field}>
            <span>Number of travellers</span>
            <input type="number" inputMode="numeric" min={1} value={travellers} onChange={(e) => setTravellers(e.target.value)} />
          </label>
        </div>
        <fieldset className={styles.field}>
          <legend>Is everyone you, your spouse or your dependent children?</legend>
          <div className={styles.radios}>
            {[true, false].map((v) => (
              <label key={String(v)} className={allFamily === v ? `${styles.radio} ${styles.radioOn}` : styles.radio}>
                <input type="radio" name={`${id}-family`} checked={allFamily === v} onChange={() => setAllFamily(v)} />
                {v ? "Yes" : "No"}
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <div className={styles.planResult} role="status" aria-live="polite">
        {!card ? (
          <p className={styles.footer}>Pick your card to see how much of your trip its certificate covers.</p>
        ) : card.stale ? (
          <div className={`${styles.verdict} ${styles.verdict_check}`}>
            <p className={styles.verdictTitle}>{COPY.stale}</p>
            <p>ClearFin last checked this certificate on {card.checked}, more than a year ago. Read the <a href={card.certificateUrl} target="_blank" rel="noopener noreferrer">current certificate</a> before relying on it.</p>
          </div>
        ) : !result ? (
          <p className={styles.footer}>Enter the trip length and the oldest traveller&rsquo;s age to see the result.</p>
        ) : (
          <>
            <p className={styles.planHeadline}>
              {med ? tripHeadline(result.medical.daysCovered, nDays) : `The ${card.name} certificate doesn't include emergency medical`}
            </p>
            {med ? (
              <div className={styles.bar} aria-hidden="true">
                <span style={{ width: `${Math.min(100, (result.medical.daysCovered / nDays) * 100)}%` }} />
              </div>
            ) : null}
            {paidWith === "not-booked" ? <p className={styles.planNote}>Shown as if you pay with the {card.name}.</p> : null}
            {result.familyNote ? <p className={styles.planNote}>Only you, your spouse and your dependent children are covered. Other travellers need their own insurance.</p> : null}
            {paidWith === "other-points" && card.trip.transferUnclear ? (
              <p className={styles.planNote}>Moved this card&rsquo;s points to that program? The certificate doesn&rsquo;t settle it: call to check.</p>
            ) : null}

            <ul className={styles.planRows}>
              <li>
                <span className={`${styles.hubTag} ${TONE[result.medical.status]}`}>{LABEL[result.medical.status]}</span>
                <strong>Emergency medical</strong>
                <p>
                  {result.medical.status === "covered" && `All ${nDays} days, up to ${money(result.medical.maxPerPerson!)} per person.`}
                  {result.medical.status === "partly" && <>The first {result.medical.daysCovered} days only, up to {money(result.medical.maxPerPerson!)} per person. Days {result.medical.daysCovered + 1}–{nDays} aren&rsquo;t covered.{med?.topUpPhone ? <> The insurer sells top-up coverage: <a href={`tel:${med.topUpPhone.replace(/[^+\d]/g, "")}`}>{med.topUpPhone}</a>.</> : null}</>}
                  {result.medical.status === "not-covered" && (band && band.days > 0
                    ? `Trips longer than ${band.days} days aren't covered at all on this card.`
                    : `Not covered for a traveller aged ${nAge}.`)}
                  {result.medical.status === "check" && <>The payment rule needs checking for how you paid.<Phone phone={card.phones["emergency-medical"]} /></>}
                  {result.medical.status === "payment-not-met" && "The way you paid doesn't meet this coverage's payment terms."}
                  {result.medical.status === "not-included" && "This card's certificate doesn't include it."}
                </p>
                {med?.conditions.length ? <ul className={styles.planConds}>{med.conditions.map((c) => <li key={c}>{c}</li>)}</ul> : null}
              </li>
              {(["cancellation", "interruption"] as const).map((part) => (
                <li key={part}>
                  <span className={`${styles.hubTag} ${TONE[result[part].status]}`}>{LABEL[result[part].status]}</span>
                  <strong>Trip {part}</strong>
                  <p>{limitText(result[part], input.cost, input.travellers)}</p>
                </li>
              ))}
            </ul>

            {card.travel.length ? (
              <>
                <p className={styles.planSub}>Other travel coverage, if the flight, hotel or rental was paid the way you chose above</p>
                <ul className={styles.planOther}>
                  {card.travel.map((t) => {
                    const pay = result.otherTravel.find((o) => o.slug === t.slug)?.payment;
                    const text = !t.included ? "Not included" : pay ? OTHER_LABEL[pay] : "Included";
                    const tone = !t.included || pay === "not-met" ? styles.tNo : pay === "check" ? styles.tCheck : styles.tOk;
                    return (
                      <li key={t.slug}>
                        <Link href={`/coverage/${card.slug}/${t.slug}`}>{situationBySlug(t.slug)?.name}</Link>
                        <span className={`${styles.hubTag} ${tone}`}>{text}</span>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}

            {card.phones["emergency-medical"] ? (
              <ul className={styles.phones}>
                <li>
                  <span>Emergency medical help, {card.phones["emergency-medical"].label}</span>{" "}
                  <a href={`tel:${card.phones["emergency-medical"].value.replace(/[^+\d]/g, "")}`}>{card.phones["emergency-medical"].value}</a>
                </li>
              </ul>
            ) : null}
            <p className={styles.source}>
              Source: <a href={card.certificateUrl} target="_blank" rel="noopener noreferrer">{card.certificateTitle}</a>, checked by ClearFin on {card.checked}. {COPY.footer}
            </p>
          </>
        )}
      </div>

      {recs && recs.cards.length ? (
        <section className={styles.alts}>
          <h3>{recs.kind === "whole" ? "Cards whose certificate covers this whole trip" : `Cards whose certificate covers all ${nDays} medical days`}</h3>
          <p className={styles.altsNote}>If the trip is paid on that card. Ordered by annual fee, then medical limit. Never by what ClearFin earns.</p>
          <AffiliateDisclosure compact />
          <div className={styles.altGrid}>
            {recs.cards.map((c) => (
              <div key={c.slug} className={styles.altCard}>
                {c.img ? <Image src={c.img} alt={c.name} width={240} height={152} className={styles.altImg} /> : null}
                <p className={styles.altName}>{c.name}</p>
                <p className={styles.altFee}>{c.annualFee === 0 ? "No annual fee" : `$${c.annualFee} annual fee`}</p>
                <Link href={`/coverage/${c.slug}`} className={styles.altLink}>See this card&rsquo;s coverage →</Link>
                <TrackedApplyLink cardId={c.cardId} href={c.bankUrl} issuer={c.issuer} className="seo-card-apply" />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
