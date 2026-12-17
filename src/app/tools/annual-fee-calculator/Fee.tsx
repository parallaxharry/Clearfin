"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { trackGa } from "@/lib/gaEvents";
import s from "../tools.module.css";

const initial = { spend: "500", fee: "120", paid: "4", free: "2", cap: "", after: "1" };
const money = (value: number) => "$" + Math.abs(value).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dollars = (value: number) => (value < 0 ? "−" : "") + money(value);
const cents = (value: number) => Math.round(value * 100) / 100;

export default function Fee() {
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
    const max = ["paid","free","after"].includes(key) ? 100 : 1000000;
    return /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(data[key]) && Number(data[key]) <= max;
  }
  const ok = (Object.keys(data) as (keyof typeof initial)[]).every(valid);
  function field(key: keyof typeof initial, title: string, unit = "$") {
    return <label>{title} ({unit})
      <input inputMode="decimal" value={data[key]} aria-invalid={!valid(key)}
        placeholder={key === "cap" ? "No cap" : undefined}
        onChange={e => { edit(); setData({ ...data, [key]: e.target.value }); }} />
      {!valid(key) && <small>Enter 0 to {unit === "%" ? "100" : "1,000,000"} with up to two decimals and no commas.</small>}
    </label>;
  }

  const monthly = Number(data.spend);
  const fee = Number(data.fee);
  const limit = capped ? Number(data.cap) : Infinity;
  const low = uneven ? cents(monthly * 0.4) : monthly;
  const high = monthly * 2 - low;
  const excess = 6 * (Math.max(0, low - limit) + Math.max(0, high - limit));
  const gross = cents(((monthly * 12 - excess) * Number(data.paid) + excess * (capped ? Number(data.after) : 0)) / 100);
  const net = cents(gross - fee);
  const free = cents(monthly * 12 * Number(data.free) / 100);
  const diff = cents(net - free);
  const extra = Number(data.paid) - Number(data.free);
  return <div className={s.grid}>
    <div className={s.panel}>
      <div className={s.line}><h2>Your spending</h2><button type="button" onClick={() => { setData(initial); setUneven(false); }}>Reset</button></div>
      <div className={s.fields}>
        {field("spend", "Monthly average")}
        {field("fee", "Annual fee")}
        {field("paid", "Paid card rate", "%")}
        {field("free", "No-fee rate", "%")}
        {field("cap", "Monthly spending cap")}
        {capped && field("after", "Rate above cap", "%")}
      </div>
      <label>Monthly spending pattern
        <select value={uneven ? "vary" : "same"} onChange={e => { edit(); setUneven(e.target.value === "vary"); }}>
          <option value="same">Same every month</option>
          <option value="vary">Alternating low and high months</option>
        </select>
      </label>
      <button type="button" className={s.sample} onClick={() => { edit(); setData({ ...initial, cap: "500" }); setUneven(true); }}>Try uneven spending with a $500 cap →</button>
    </div>
    <div className={s.result}>
      <div aria-live="polite" aria-atomic="true">
        <span className={s.label}>Annual difference · CAD</span>
        {ok ? <>
          <div className={s.amount}>{money(diff)}</div>
          <h2>{diff === 0 ? "Both cards tie" : diff > 0 ? "The paid card earns more" : "The no-fee card earns more"}</h2>
          <p>{uneven ? "Six months at " + money(low) + " and six at " + money(high) : money(monthly) + " each month"}</p>
          <dl>{([["Paid card cash back", gross], ["Annual fee", -fee], ["Paid card after fee", net], ["No-fee card", free]] as const).map(([name, value]) =>
            <div key={name} className={s.line}><dt>{name}</dt><dd>{dollars(value)}</dd></div>)}</dl>
          <p>{capped ? money(excess) + " of annual spending earns the rate above the cap." :
            extra > 0 ? "Break-even spending is " + money(fee * 100 / (12 * extra)) + " per month." : "The paid card cannot pull ahead at these rates."}</p>
        </> : <p>Check the highlighted fields to see your comparison.</p>}
      </div>
      <Link className={s.cta} href="/compare-credit-cards-canada" onClick={() => trackGa("annual_fee_compare", "annual_fee")}>Compare cards →</Link>
    </div>
  </div>;
}
