"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { trackGa } from "@/lib/gaEvents";
import type { CardRules } from "@/lib/rewards/types";
import { compareCostco, comparisonCards } from "./model";
import s from "../tools.module.css";

const initial = { warehouse: "500", online: "100", gas: "150", used: "0", rate: "1.5", fee: "0" };
type Key = keyof typeof initial;
const dollars = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const money = (n: number) => dollars.format(n);

export default function Costco({ cards }: { cards: CardRules[] }) {
  const [data, setData] = useState(initial);
  const [rival, setRival] = useState("flat");
  const started = useRef(false);
  function update(next: typeof initial) {
    if (!started.current) {
      started.current = true;
      trackGa("costco_start", "costco");
    }
    setData(next);
  }
  const max = (key: Key) => key === "rate" ? 100 : key === "used" ? 5000 : 1000000;
  const valid = (key: Key) => /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(data[key]) && Number(data[key]) <= max(key);
  const ok = (Object.keys(data) as Key[]).every(key => (rival !== "flat" && (key === "rate" || key === "fee")) || valid(key));
  const choices = comparisonCards(cards);
  const comparison = choices.find(c=>c.id===rival);
  function field(key: Key, title: string) {
    return <label>{title} ({key === "rate" ? "%" : "$"})
      <input inputMode="decimal" aria-invalid={!valid(key)} value={data[key]}
        onChange={e => update({ ...data, [key]: e.target.value })} />
      {!valid(key) && <small>Enter 0 to {max(key)} with up to two decimals and no commas.</small>}
    </label>;
  }

  // Rates, caps and acceptance come from the shared rewards engine and the checked card files.
  const num = (key: Key) => (valid(key) ? Number(data[key]) : 0);
  const monthly = { warehouse: num("warehouse"), online: num("online"), gas: num("gas") };
  const result = compareCostco(cards, monthly, num("used"),
    rival === "flat" ? { kind: "flat", rate: num("rate"), fee: num("fee") } : { kind: "card", id: rival });
  const lineReward = (i: number) => Math.round(result.cibc.lines.filter(l => l.line === i).reduce((sum, l) => sum + l.reward, 0) * 100) / 100;
  const [storeReward, onlineReward, gasReward] = [0, 1, 2].map(lineReward);
  const total = result.cibc.gross;
  const other = result.other.net;
  const difference = Math.round((total - other) * 100) / 100;
  const online = monthly.online * 12;
  const gas = monthly.gas * 12;
  const available = Math.max(0, 5000 - num("used"));
  const spend = online + gas + monthly.warehouse * 12;

  return <div className={s.grid}>
    <div className={s.panel}>
      <div className={s.line}><h2>Monthly spending</h2><button type="button" onClick={() => { setData(initial); setRival("flat"); }}>Reset</button></div>
      <div className={s.fields}>
        {field("warehouse", "Warehouse")}
        {field("online", "Costco.ca")}
        {field("gas", "Costco Gas")}
      </div>
      <details>
        <summary>Other gas or EV charging on this card?</summary>
        {field("used", "Annual fuel limit used elsewhere")}
        <p>Enter up to $5,000 for the year. This reduces the amount of Costco Gas that earns 3%.</p>
      </details>
      <h2 className={s.other}>Comparison card</h2>
      <label>Compare with
        <select value={rival} onChange={e => { update(data); setRival(e.target.value); }}>
          <option value="flat">A flat-rate card (enter the rate)</option>
          {choices.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      {rival.startsWith("rogers-") && <p>Uses the standard Canadian rate without a linked Rogers service or redemption bonus.</p>}
      {comparison?.reward === "points" && <p>Estimated rewards value · {comparison.valuation ?? (rival==="amex-green" ? "$10 per 1,000 points toward eligible purchases." : "$10 per 10,000 PC Optimum points in store.")}</p>}
      {rival === "flat" && <p>1.5% is an example for a separate card. Enter your own rate and fee, or select a card above.</p>}
      {rival === "flat" && <div className={s.fields}>
        {field("rate", "Flat cash back")}
        {field("fee", "Annual fee")}
      </div>}
      <button type="button" onClick={() => update({ ...initial, online: "0", gas: "0" })}>Try warehouse shopping only →</button>
    </div>
    <div className={s.result}>
      <div aria-live="polite" aria-atomic="true">
        <span className={s.label}>CIBC Costco · Annual cash back</span>
        {ok ? <>
          <div className={s.amount}>{money(total)}</div>
          <h2>{difference === 0 ? "Both cards tie" : (difference > 0 ? "CIBC Costco" : rival === "flat" ? "The flat-rate card" : result.otherName) + " leads by " + money(Math.abs(difference))}</h2>
          <p>Based on {money(spend)} in annual Costco purchases.</p>
          <dl>{([["Warehouse", storeReward], ["Costco.ca", onlineReward], ["Costco Gas", gasReward], ["CIBC Costco total", total], [(rival === "flat" ? "Flat-rate card" : result.otherName) + " after fee", other]] as const).map(([name, value]) =>
            <div key={name} className={s.line}><dt>{name}</dt><dd>{money(value)}</dd></div>)}</dl>
          {result.refused.length > 0 && <p>{result.otherName} is not accepted at {result.refused.join(", ")}, so it earns nothing there.</p>}
          <p>{online > 8000 || gas > available ? money(Math.max(0, online - 8000) + Math.max(0, gas - available)) + " of online and fuel spending earns 1% above the limits." : "All online and fuel spending fits within the bonus limits."}</p>
          {available < 5000 && <p>{money(available)} of the shared fuel limit is available for Costco Gas.</p>}
        </> : <p>Check your entries, including any other gas or EV spending.</p>}
      </div>
      <Link className={s.cta} href="/credit-cards/cibc-costco" onClick={() => trackGa("costco_review", "costco")}>Read the card review →</Link>
    </div>
  </div>;
}
