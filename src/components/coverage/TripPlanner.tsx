"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import TrackedApplyLink from "@/components/TrackedApplyLink";
import {
  COPY, planTrip, recommendTrip, situationBySlug,
  type LimitResult, type PaidWith, type PartStatus, type PaymentCheck, type TripInput,
} from "@/lib/coverageModel";
import type { PlannerCard } from "@/lib/coveragePlanner";
import styles from "./trip.module.css";

/*
 * Trip planner, built on the calculator's step / result shell (globals.css
 * .step-* and .result-*) so it reads as the same ClearFin tool.
 * Everything runs in the browser; answers are never stored or sent.
 */

type StepId = "card" | "paid" | "days" | "age" | "cost" | "people";

const PAID: { value: PaidWith; label: string; short: string }[] = [
  { value: "card", label: "All on this card", short: "Paid on the card" },
  { value: "own-points", label: "This card's points, with the taxes on the card", short: "Card's points + taxes" },
  { value: "own-points-only", label: "This card's points only, nothing charged", short: "Card's points only" },
  { value: "other-points", label: "Points from another program, including points moved to an airline or hotel", short: "Other program's points" },
  { value: "partly", label: "Partly on this card", short: "Partly on the card" },
  { value: "other", label: "Not on this card", short: "Not on this card" },
  { value: "not-booked", label: "Not booked yet", short: "Not booked yet" },
];

const RANGE = {
  days: { min: 1, max: 60, presets: [[3, "Long weekend"], [7, "One week"], [14, "Two weeks"], [21, "Three weeks"], [30, "A month"]] },
  age: { min: 0, max: 90, presets: [[30, "30"], [45, "45"], [60, "60"], [64, "64"], [65, "65"], [70, "70"], [75, "75"]] },
  cost: { min: 0, max: 20000, presets: [[0, "Not sure"], [1500, "$1,500"], [3000, "$3,000"], [5000, "$5,000"], [10000, "$10,000"]] },
  people: { min: 1, max: 8, presets: [[1, "Just me"], [2, "Two"], [3, "Three"], [4, "Four"]] },
} as const;

const money = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
const perPerson = (max: number | "unlimited" | null) => (max === "unlimited" ? "with no dollar maximum in the certificate" : `up to ${money(max ?? 0)} per person`);
const tel = (v: string) => `tel:${v.replace(/[^+\d]/g, "")}`;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const TONE: Record<PartStatus, "ok" | "warn" | "no"> = {
  covered: "ok", partly: "warn", check: "warn", "needs-cost": "warn", "needs-days": "warn",
  "not-covered": "no", "not-included": "no", "payment-not-met": "no",
};
const STATUS: Record<PartStatus, string> = {
  covered: "Covered", partly: "Partly covered", check: COPY.check, "needs-cost": "Add the cost", "needs-days": "Add the length",
  "not-covered": "Not covered", "not-included": "Not included", "payment-not-met": "Payment terms not met",
};
const OTHER: Record<PaymentCheck, [string, "ok" | "warn" | "no"]> = {
  met: ["Included", "ok"], "not-met": ["Payment terms not met", "no"], check: [COPY.check, "warn"],
};

function Pill({ tone, children }: { tone: "ok" | "warn" | "no"; children: React.ReactNode }) {
  return <span className={`${styles.pill} ${styles[`pill_${tone}`]}`}>{children}</span>;
}

function limitText(r: LimitResult, cost: number, travellers: number) {
  switch (r.status) {
    case "covered": return `Up to ${money(r.amountCovered)}: the whole prepaid cost for ${travellers === 1 ? "one traveller" : `${travellers} travellers`}.`;
    case "partly": return `Up to ${money(r.amountCovered)} of ${money(cost)}. The other ${money(r.shortBy)} isn't covered.`;
    case "check":
      return r.amountCovered > 0
        ? `Up to ${money(r.amountCovered)} if the payment terms are met. Check how the certificate treats the way you paid.`
        : "Only the part you charged to this card (or paid with its own points) counts, up to the certificate's limits. Check the amount with the insurer.";
    case "needs-cost": return "Add the prepaid, non-refundable trip cost to see the amount.";
    case "payment-not-met": return "The way you paid doesn't meet this coverage's payment terms.";
    default: return "This card's certificate doesn't include it.";
  }
}

/** Example shown in the opening panel: real numbers from the first fresh card with medical days. */
function GatePreview({ cards }: { cards: PlannerCard[] }) {
  const sample = cards.find((c) => !c.stale && c.trip.medical);
  if (!sample) return null;
  const days = 21;
  const r = planTrip(sample.trip, { paidWith: "card", cost: 0, travellers: 1, allFamily: true, days, oldestAge: 45 });
  const pct = (r.medical.daysCovered / days) * 100;
  return (
    <div className={styles.preview}>
      <span className={styles.previewEyebrow}>A trip, checked</span>
      <h3>Three weeks away. How many days are covered?</h3>
      <div className={styles.previewSpot}>
        {sample.img ? <div className={styles.previewArt}><Image src={sample.img} alt="" fill sizes="220px" style={{ objectFit: "contain" }} /></div> : null}
        <div className={styles.previewValue}>
          <span>Emergency medical</span>
          <strong>{r.medical.daysCovered} of {days}</strong>
          <small>days covered by the {sample.name} certificate</small>
        </div>
      </div>
      <div className={styles.previewBars}>
        <div className={styles.barLabel}><span>Your trip</span><strong>{days} days</strong></div>
        <div className={styles.track}><div className={styles.trackTrip} style={{ width: "100%" }} /></div>
        <div className={styles.barLabel}><span>Covered by the certificate</span><strong>{r.medical.daysCovered} days</strong></div>
        <div className={styles.track}><div className={styles.trackCovered} style={{ width: `${pct}%` }} /></div>
      </div>
      <p className={styles.previewNote}>Example: oldest traveller 45, trip paid on the card. From the certificate ClearFin read on {sample.checked}.</p>
    </div>
  );
}

export default function TripPlanner({
  cards, initialSlug, gate = false,
}: { cards: PlannerCard[]; initialSlug?: string; gate?: boolean }) {
  const steps = useMemo<StepId[]>(
    () => (initialSlug ? ["paid", "days", "age", "cost", "people"] : ["card", "paid", "days", "age", "cost", "people"]),
    [initialSlug],
  );
  const [stage, setStage] = useState<"gate" | number | "result">(gate ? "gate" : 0);
  const [slug, setSlug] = useState(initialSlug ?? "");
  const [paidWith, setPaidWith] = useState<PaidWith>("card");
  const [days, setDays] = useState(14);
  const [age, setAge] = useState(45);
  const [cost, setCost] = useState(3000);
  const [people, setPeople] = useState(2);
  const [allFamily, setAllFamily] = useState(true);

  const card = cards.find((c) => c.slug === slug);
  const input: TripInput = { paidWith, cost, travellers: people, allFamily, days, oldestAge: age };

  const go = (next: "gate" | number | "result") => {
    setStage(next);
    requestAnimationFrame(() => document.getElementById("trip-planner")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const nextFrom = (i: number) => go(i + 1 >= steps.length ? "result" : i + 1);

  /* ---------- Opening panel ---------- */
  if (stage === "gate") {
    return (
      <section id="tool">
        <div className="tool-wrap" id="trip-planner">
          <div className="tool-stage">
            <div className="tool-gate">
              <div className="gate-copy">
                <div className="gate-eyebrow"><span>Trip planner</span> · Built for Canada</div>
                <h1 className="gate-title">Will your card cover your <span className="ital">trip?</span></h1>
                <p className="gate-sub">
                  Tell us about the trip and the card you&rsquo;re paying with. ClearFin checks it against the card&rsquo;s
                  insurance certificate: days of emergency medical, cancellation and interruption, and how points bookings are treated.
                </p>
                <button type="button" className="gate-btn" onClick={() => go(0)}>
                  <span className="gate-btn-text">Check my trip</span>
                  <span className="gate-btn-arrow">→</span>
                </button>
                <div className="gate-foot">
                  <span>6 quick questions</span>
                  <span>No signup</span>
                  <span>Nothing stored</span>
                </div>
              </div>
              <div className="gate-visual" style={{ minWidth: 0, width: "100%", transform: "none", margin: 0 }}>
                <GatePreview cards={cards} />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const shell = (children: React.ReactNode) =>
    gate ? (
      <section id="tool"><div className="tool-wrap" id="trip-planner"><div className="tool-stage open">{children}</div></div></section>
    ) : (
      <div className={styles.embed} id="trip-planner">{children}</div>
    );

  /* ---------- One question at a time ---------- */
  if (typeof stage === "number") {
    const id = steps[stage];
    const progress = (stage / steps.length) * 100;
    const range = id === "days" || id === "age" || id === "cost" || id === "people" ? RANGE[id] : null;
    const value = id === "days" ? days : id === "age" ? age : id === "cost" ? cost : people;
    const set = id === "days" ? setDays : id === "age" ? setAge : id === "cost" ? setCost : setPeople;
    const canNext = id !== "card" || !!card;

    const question: Record<StepId, [string, string]> = {
      card: ["Which card are you travelling with?", "Cards whose insurance certificate ClearFin has read"],
      paid: ["How did you pay for the trip?", "Flights, hotel and prepaid tours. Points rules differ by card."],
      days: ["How long is the trip?", "Count the departure day and the day you come home"],
      age: ["How old is the oldest traveller?", "Their age on the day you leave. Many cards cover fewer days from 65."],
      cost: ["What did the trip cost?", "Prepaid and non-refundable, including taxes"],
      people: ["Who's travelling?", "Including you"],
    };
    const unit = id === "days" ? (days === 1 ? "day" : "days") : id === "age" ? "years old" : id === "people" ? (people === 1 ? "traveller" : "travellers") : "prepaid";

    return shell(
      <div className="step-shell step-visible">
        <div className="step-progress-bar"><div className="step-progress-fill" style={{ width: `${progress}%` }} /></div>
        <div className="step-count">
          <span className="step-count-current">{stage + 1}</span>
          <span className="step-count-sep"> / </span>
          <span className="step-count-total">{steps.length}</span>
        </div>
        <div className="step-icon">{String(stage + 1).padStart(2, "0")}</div>
        <h2 className="step-question">{question[id][0]}</h2>
        <p className="step-hint">{question[id][1]}</p>

        {id === "card" ? (
          <div className={styles.cardGrid} role="radiogroup" aria-label="Your card">
            {cards.map((c) => (
              <button
                key={c.slug}
                type="button"
                role="radio"
                aria-checked={slug === c.slug}
                className={slug === c.slug ? `${styles.cardTile} ${styles.cardTileOn}` : styles.cardTile}
                onClick={() => { setSlug(c.slug); nextFrom(stage); }}
              >
                {c.img ? <span className={styles.cardTileArt}><Image src={c.img} alt="" fill sizes="160px" style={{ objectFit: "contain" }} /></span> : null}
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        ) : null}

        {id === "paid" ? (
          <div className={styles.choices} role="radiogroup" aria-label="How you paid">
            {PAID.map((p) => (
              <button
                key={p.value}
                type="button"
                role="radio"
                aria-checked={paidWith === p.value}
                className={paidWith === p.value ? `${styles.choice} ${styles.choiceOn}` : styles.choice}
                onClick={() => { setPaidWith(p.value); nextFrom(stage); }}
              >
                {p.label}
              </button>
            ))}
          </div>
        ) : null}

        {range ? (
          <>
            <div className="step-amount-display">
              <label className={styles.bigValue}>
                {id === "cost" ? <span className="step-amount-value" aria-hidden="true">$</span> : null}
                <input
                  className={`step-amount-value ${styles.bigInput}`}
                  type="number"
                  inputMode="numeric"
                  min={range.min}
                  max={id === "cost" ? 1000000 : range.max}
                  value={value}
                  aria-label={question[id][0]}
                  style={{ width: `${Math.max(1, String(value).length) + 0.6}ch` }}
                  onChange={(e) => set(clamp(Math.floor(Number(e.target.value) || 0), range.min, id === "cost" ? 1000000 : range.max))}
                />
              </label>
              <span className="step-amount-label">{unit}</span>
            </div>
            <div className="step-slider-wrap">
              <input
                type="range"
                className="step-slider"
                min={range.min}
                max={range.max}
                step={id === "cost" ? 100 : 1}
                value={Math.min(value, range.max)}
                aria-label={question[id][0]}
                style={{ "--pct": `${((Math.min(value, range.max) - range.min) / (range.max - range.min)) * 100}%` } as CSSProperties}
                onChange={(e) => set(Number(e.target.value))}
              />
              <div className="step-slider-labels">
                <span>{id === "cost" ? money(range.min) : range.min}</span>
                <span>{id === "cost" ? `${money(range.max)}+` : `${range.max}${id === "days" || id === "age" ? "+" : ""}`}</span>
              </div>
            </div>
            <div className="step-presets">
              {range.presets.map(([v, label]) => (
                <button key={label} type="button" className={`step-preset${value === v ? " active" : ""}`} onClick={() => set(v)}>
                  {label}
                </button>
              ))}
            </div>
          </>
        ) : null}

        {id === "people" ? (
          <fieldset className={styles.family}>
            <legend>Is everyone you, your spouse or your dependent children?</legend>
            <div className={styles.segment}>
              {[true, false].map((v) => (
                <button key={String(v)} type="button" aria-pressed={allFamily === v} onClick={() => setAllFamily(v)}>
                  {v ? "Yes" : "No, others too"}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        <div className="step-nav">
          {stage > 0 || gate ? (
            <button type="button" className="step-back" onClick={() => go(stage > 0 ? stage - 1 : "gate")}>← Back</button>
          ) : null}
          {id !== "card" && id !== "paid" ? (
            <button type="button" className="step-next" disabled={!canNext} onClick={() => nextFrom(stage)}>
              {stage + 1 >= steps.length ? "See my coverage →" : "Next →"}
            </button>
          ) : null}
        </div>
      </div>,
    );
  }

  /* ---------- Result ---------- */
  if (!card) return shell(<div className="result-shell result-visible"><p>Pick a card first.</p></div>);
  const r = card.stale ? null : planTrip(card.trip, input);
  const recs = r ? recommendTrip(cards, card.slug, input) : null;
  const med = card.trip.medical;
  const band = med?.daysByAge.find((b) => age <= b.maxAge);
  const medPhone = card.phones["emergency-medical"];
  const paidShort = PAID.find((p) => p.value === paidWith)!.short;
  const chips: [string, number][] = [
    ...(initialSlug ? [] : ([[card.name, steps.indexOf("card")]] as [string, number][])),
    [paidShort, steps.indexOf("paid")],
    [`${days} ${days === 1 ? "day" : "days"}`, steps.indexOf("days")],
    [`Oldest ${age}`, steps.indexOf("age")],
    [cost > 0 ? money(cost) : "Cost not given", steps.indexOf("cost")],
    [`${people} ${people === 1 ? "traveller" : "travellers"}${allFamily ? "" : ", not all family"}`, steps.indexOf("people")],
  ];

  return shell(
    <div className={`result-shell result-visible ${styles.result}`}>
      <div className="result-header">
        <div className="result-eyebrow">{card.name} · certificate check</div>
        {card.stale || !r ? (
          <h2 className="result-title">This card is <span className="ital">{COPY.stale.toLowerCase()}</span>.</h2>
        ) : med ? (
          <h2 className="result-title">
            Your card&rsquo;s certificate covers <span className="result-leak">{r.medical.daysCovered} of {days}</span> days.
          </h2>
        ) : (
          <h2 className="result-title">This certificate doesn&rsquo;t include <span className="ital">emergency medical</span>.</h2>
        )}
      </div>

      <div className={styles.chips} aria-label="Your answers">
        {chips.map(([label, i]) => (
          <button key={label} type="button" className="step-summary-chip" onClick={() => go(i)} aria-label={`Change: ${label}`}>
            {label} <span aria-hidden="true">✎</span>
          </button>
        ))}
      </div>

      {card.stale || !r ? (
        <div className={styles.note}>
          ClearFin last checked this certificate on {card.checked}, more than a year ago. Read the{" "}
          <a href={card.certificateUrl} target="_blank" rel="noopener noreferrer">current certificate</a> before relying on it.
        </div>
      ) : (
        <>
          {med ? (
            <div className={styles.timeline} aria-hidden="true">
              <div className={styles.timelineTrack}>
                <span className={styles.timelineOn} style={{ width: `${(r.medical.daysCovered / days) * 100}%` }} />
              </div>
              <div className={styles.timelineLabels}>
                <span>Day 1</span>
                {r.medical.daysCovered > 0 && r.medical.daysCovered < days ? (
                  <span style={{ left: `${(r.medical.daysCovered / days) * 100}%` }} className={styles.timelineMark}>Day {r.medical.daysCovered}</span>
                ) : null}
                <span>Day {days}</span>
              </div>
            </div>
          ) : null}

          {paidWith === "not-booked" ? <p className={styles.note}>Shown as if you pay for the trip with the {card.name}.</p> : null}
          {r.familyNote ? <p className={styles.note}>Only you, your spouse and your dependent children are covered. Other travellers need their own insurance.</p> : null}
          {paidWith === "other-points" && card.trip.transferUnclear ? (
            <p className={styles.note}>Moved this card&rsquo;s points to that program? The certificate doesn&rsquo;t settle it: call to check.</p>
          ) : null}

          <ul className={styles.ledger}>
            <li>
              <div className={styles.ledgerHead}><strong>Emergency medical</strong><Pill tone={TONE[r.medical.status]}>{STATUS[r.medical.status]}</Pill></div>
              <p>
                {r.medical.status === "covered" && `All ${days} days, ${perPerson(r.medical.maxPerPerson)}.`}
                {r.medical.status === "partly" && (
                  <>The first {r.medical.daysCovered} days, {perPerson(r.medical.maxPerPerson)}. Days {r.medical.daysCovered + 1} to {days}{" "}aren&rsquo;t covered.
                    {med?.topUpPhone ? <> Top-up coverage from the insurer: <a href={tel(med.topUpPhone)}>{med.topUpPhone}</a>.</> : null}</>
                )}
                {r.medical.status === "not-covered" && (band && band.days > 0
                  ? `Trips longer than ${band.days} days aren't covered at all on this card.`
                  : `Not covered for a traveller aged ${age}.`)}
                {r.medical.status === "check" && (
                  <>The payment rule needs checking for how you paid.{medPhone ? <> Call {medPhone.label}: <a href={tel(medPhone.value)}>{medPhone.value}</a>.</> : null}</>
                )}
                {r.medical.status === "payment-not-met" && "The way you paid doesn't meet this coverage's payment terms."}
                {r.medical.status === "not-included" && "This card's certificate doesn't include it."}
              </p>
              {med?.conditions.length ? <ul className={styles.conds}>{med.conditions.map((c) => <li key={c}>{c}</li>)}</ul> : null}
            </li>
            {(["cancellation", "interruption"] as const).map((part) => (
              <li key={part}>
                <div className={styles.ledgerHead}><strong>Trip {part}</strong><Pill tone={TONE[r[part].status]}>{STATUS[r[part].status]}</Pill></div>
                <p>{limitText(r[part], cost, people)}</p>
              </li>
            ))}
          </ul>

          {card.travel.length ? (
            <>
              <h3 className={styles.subhead}>Other travel coverage</h3>
              <p className={styles.subnote}>Assuming the flight, hotel or rental was paid the way you chose.</p>
              <ul className={styles.otherList}>
                {card.travel.map((t) => {
                  const pay = r.otherTravel.find((o) => o.slug === t.slug)?.payment;
                  const [label, tone] = !t.included ? (["Not included", "no"] as const) : pay ? OTHER[pay] : (["Included", "ok"] as const);
                  return (
                    <li key={t.slug}>
                      <Link href={`/coverage/${card.slug}/${t.slug}`}>{situationBySlug(t.slug)?.name} →</Link>
                      <Pill tone={tone}>{label}</Pill>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}

          <p className={styles.source}>
            Source: <a href={card.certificateUrl} target="_blank" rel="noopener noreferrer">{card.certificateTitle}</a>, checked by ClearFin on {card.checked}. {COPY.footer}
          </p>
          {medPhone ? (
            <div className={styles.help}>
              <span>Emergency medical help while away</span>
              <a href={tel(medPhone.value)}>{medPhone.value}</a>
              <small>{medPhone.label}</small>
            </div>
          ) : null}

          {recs && recs.cards.length ? (
            <section className={styles.recs}>
              <h3 className={styles.subhead}>
                {recs.kind === "whole" ? "Cards whose certificate covers this whole trip" : `Cards whose certificate covers all ${days} medical days`}
              </h3>
              <p className={styles.subnote}>If the trip is paid on that card. Ordered by annual fee, then medical limit. Never by what ClearFin earns.</p>
              <AffiliateDisclosure compact />
              <div className={styles.recGrid}>
                {recs.cards.map((c) => (
                  <div key={c.slug} className={styles.recCard}>
                    {c.img ? <span className={styles.recArt}><Image src={c.img} alt={c.name} fill sizes="200px" style={{ objectFit: "contain" }} /></span> : null}
                    <strong>{c.name}</strong>
                    <span className={styles.recFee}>{c.annualFee === 0 ? "No annual fee" : `${money(c.annualFee)} annual fee`}</span>
                    <Link href={`/coverage/${c.slug}`}>See its coverage →</Link>
                    <TrackedApplyLink cardId={c.cardId} href={c.bankUrl} issuer={c.issuer} className="seo-card-apply" />
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}

      <div className="step-nav">
        <button type="button" className="step-back" onClick={() => go(steps.length - 1)}>← Change answers</button>
        <button type="button" className="step-next" onClick={() => go(0)}>Check another trip</button>
      </div>
    </div>,
  );
}
