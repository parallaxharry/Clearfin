"use client";

import { useRef, useState } from "react";
import { valueCards } from "@/lib/rewards/engine";
import type { CardRules, Category, SetResult } from "@/lib/rewards/types";
import Link from "next/link";
import { trackGa } from "@/lib/gaEvents";
import s from "../tools.module.css";

const initial = { spend: "500", fee: "120", paid: "4", free: "2", cap: "", after: "1" };
const money = (value: number) =>
  "$" + Math.abs(value).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dollars = (value: number) => (value < 0 ? "−" : "") + money(value);
const cents = (value: number) => Math.round(value * 100) / 100;

// With one category, six low and six high statements use this much of each monthly tier.
function estimate(card: CardRules, category: Category, low: number, high: number, quebec: boolean) {
  const earn = card.earn.map((rule) => {
    if (rule.cap?.per !== "month") return rule;
    const limit = rule.cap.spend;
    return {
      ...rule,
      cap: { per: "year" as const, spend: cents(6 * (Math.min(low, limit) + Math.min(high, limit))) },
    };
  });
  return valueCards([{ ...card, earn }], [{ category, annual: cents(6 * (low + high)) }], { quebec });
}

function breakdown(card: CardRules, result: SetResult) {
  return (
    <p>
      <strong>{card.name}</strong>
      <br />
      {result.lines.map((line) => money(line.spend) + " at " + line.bps / 100 + "%").join(" + ") || "No spending"}
    </p>
  );
}

export default function Fee({ cards }: { cards: CardRules[] }) {
  const [named, setNamed] = useState(false);
  const [qc, setQc] = useState(false);
  const [category, setCategory] = useState<Category>("grocery");
  const [paidId, setPaid] = useState("bmo-cashback-world-elite");
  const [freeId, setFree] = useState("bmo-cashback");
  const paidCards = cards.filter((c) => c.fee.annual > 0);
  const freeCards = cards.filter((c) => !c.fee.annual && !(qc && c.id === "simplii-cashback"));
  const paidCard = paidCards.find((c) => c.id === paidId) ?? paidCards[0];
  const freeCard = freeCards.find((c) => c.id === freeId) ?? freeCards[0];
  const usingCards = named && !!paidCard && !!freeCard;
  const [data, setData] = useState(initial);
  const [uneven, setUneven] = useState(false);
  const started = useRef(false);
  function edit() {
    if (!started.current) {
      started.current = true;
      trackGa("annual_fee_start", "annual_fee");
    }
  }
  const capped = data.cap !== "";
  function valid(key: keyof typeof initial) {
    if ((key === "cap" || key === "after") && !capped) return true;
    const max = ["paid", "free", "after"].includes(key) ? 100 : 1000000;
    return /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(data[key]) && Number(data[key]) <= max;
  }
  const ok = usingCards ? valid("spend") : (Object.keys(data) as (keyof typeof initial)[]).every(valid);
  function field(key: keyof typeof initial, title: string, unit = "$") {
    return (
      <label>
        {title} ({unit})
        <input
          inputMode="decimal"
          value={data[key]}
          aria-invalid={!valid(key)}
          placeholder={key === "cap" ? "No cap" : undefined}
          onChange={(e) => {
            edit();
            setData({ ...data, [key]: e.target.value });
          }}
        />
        {!valid(key) && (
          <small>Enter 0 to {unit === "%" ? "100" : "1,000,000"} with up to two decimals and no commas.</small>
        )}
      </label>
    );
  }

  const monthly = Number(data.spend);

  const limit = capped ? Number(data.cap) : Infinity;
  const low = uneven ? cents(monthly * 0.4) : monthly;
  const high = monthly * 2 - low;
  const excess = 6 * (Math.max(0, low - limit) + Math.max(0, high - limit));
  const paidResult = usingCards && ok ? estimate(paidCard, category, low, high, qc) : null;
  const freeResult = usingCards && ok ? estimate(freeCard, category, low, high, qc) : null;
  const fee = paidResult?.fee ?? Number(data.fee);
  const gross =
    paidResult?.gross ??
    cents(((monthly * 12 - excess) * Number(data.paid) + excess * (capped ? Number(data.after) : 0)) / 100);
  const net = cents(gross - fee);
  const free = freeResult?.net ?? cents((monthly * 12 * Number(data.free)) / 100);
  const diff = cents(net - free);
  const extra = Number(data.paid) - Number(data.free);
  return (
    <div className={s.grid}>
      <div className={s.panel}>
        <div className={s.line}>
          <h2>Your spending</h2>
          <button
            type="button"
            onClick={() => {
              setData(initial);
              setUneven(false);
              setNamed(false);
              setQc(false);
              setPaid("bmo-cashback-world-elite");
              setFree("bmo-cashback");
              setCategory("grocery");
            }}
          >
            Reset
          </button>
        </div>
        {paidCards.length && cards.some((c) => !c.fee.annual) ? (
          <div className={s.modes}>
            <button
              type="button"
              aria-pressed={!named}
              onClick={() => {
                edit();
                setNamed(false);
              }}
            >
              Custom rates
            </button>
            <button
              type="button"
              aria-pressed={named}
              onClick={() => {
                edit();
                setNamed(true);
              }}
            >
              Choose cards
            </button>
          </div>
        ) : null}
        {named && (
          <label>
            Residence
            <select
              value={qc ? "qc" : "other"}
              onChange={(e) => {
                setQc(e.target.value === "qc");
                if (freeId === "simplii-cashback") setFree("bmo-cashback");
              }}
            >
              <option value="other">Outside Quebec</option>
              <option value="qc">Quebec</option>
            </select>
          </label>
        )}
        {named && !usingCards && <p>No eligible pair available. Showing custom rates.</p>}
        {usingCards && (
          <>
            <label className={s.choice}>
              Card with annual fee
              <select value={paidCard.id} onChange={(e) => setPaid(e.target.value)}>
                {paidCards.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.choice}>
              No-fee card
              <select value={freeCard.id} onChange={(e) => setFree(e.target.value)}>
                {freeCards.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <div className={s.fields}>
          {field("spend", "Monthly average")}
          {usingCards ? (
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                <option value="grocery">Groceries</option>
                <option value="gas">Gas</option>
                <option value="dining">Dining</option>
                <option value="recurring">Recurring bills</option>
                <option value="other">Other</option>
              </select>
            </label>
          ) : (
            <>
              {field("fee", "Annual fee")}
              {field("paid", "Paid card rate", "%")}
              {field("free", "No-fee rate", "%")}
              {field("cap", "Monthly spending cap")}
              {capped && field("after", "Rate above cap", "%")}
            </>
          )}
        </div>
        <label>
          Monthly spending pattern
          <select
            value={uneven ? "vary" : "same"}
            onChange={(e) => {
              edit();
              setUneven(e.target.value === "vary");
            }}
          >
            <option value="same">Same every month</option>
            <option value="vary">Alternating low and high months</option>
          </select>
        </label>
        {usingCards ? (
          <p>
            Assumes eligible purchases at merchants accepting both cards.{" "}
            {freeCard.id.startsWith("rogers-") && "Uses the standard rate without a linked Rogers service or redemption boost."}
            {freeCard.id === "cibc-costco" &&
              "Requires Costco membership. Use the Costco tool for Costco purchases."}
            {freeCard.id.startsWith("tangerine-") && "Assumes you select this category when available."}
          </p>
        ) : (
          <button
            type="button"
            className={s.sample}
            onClick={() => {
              edit();
              setData({ ...initial, cap: "500" });
              setUneven(true);
            }}
          >
            Try uneven spending with a $500 cap →
          </button>
        )}
      </div>
      <div className={s.result}>
        <div aria-live="polite" aria-atomic="true">
          <span className={s.label}>Annual difference · CAD</span>
          {ok ? (
            <>
              <div className={s.amount}>{money(diff)}</div>
              <h2>
                {diff === 0
                  ? "Both cards tie"
                  : diff > 0
                    ? "The paid card earns more"
                    : "The no-fee card earns more"}
              </h2>
              <p>
                {uneven
                  ? "Six months at " + money(low) + " and six at " + money(high)
                  : money(monthly) + " each month"}
              </p>
              <dl>
                {(
                  [
                    ["Paid card cash back", gross],
                    ["Annual fee", -fee],
                    ["Paid card after fee", net],
                    ["No-fee card", free],
                  ] as const
                ).map(([name, value]) => (
                  <div key={name} className={s.line}>
                    <dt>{name}</dt>
                    <dd>{dollars(value)}</dd>
                  </div>
                ))}
              </dl>
              {paidResult && freeResult ? (
                <>
                  {breakdown(paidCard, paidResult)}
                  {breakdown(freeCard, freeResult)}
                </>
              ) : (
                <p>
                  {capped
                    ? money(excess) + " of annual spending earns the rate above the cap."
                    : extra > 0
                      ? "Break-even spending is " + money((fee * 100) / (12 * extra)) + " per month."
                      : "The paid card cannot pull ahead at these rates."}
                </p>
              )}
            </>
          ) : (
            <p>Check the highlighted fields to see your comparison.</p>
          )}
        </div>
        <Link
          className={s.cta}
          href="/compare-credit-cards-canada"
          onClick={() => trackGa("annual_fee_compare", "annual_fee")}
        >
          Compare cards →
        </Link>
      </div>
    </div>
  );
}
