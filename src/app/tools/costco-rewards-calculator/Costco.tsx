"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { trackGa } from "@/lib/gaEvents";
import s from "../tools.module.css";

const initial = { warehouse: "500", online: "100", gas: "150", used: "0", rate: "1.5", fee: "0" };
type Key = keyof typeof initial;
const dollars = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const money = (cents: number) => dollars.format(cents / 100);

export default function Costco() {
  const [data, setData] = useState(initial);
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
  const ok = (Object.keys(data) as Key[]).every(valid);
  function field(key: Key, title: string) {
    return <label>{title} ({key === "rate" ? "%" : "$"})
      <input inputMode="decimal" aria-invalid={!valid(key)} value={data[key]}
        onChange={e => update({ ...data, [key]: e.target.value })} />
      {!valid(key) && <small>Enter 0 to {max(key)} with up to two decimals and no commas.</small>}
    </label>;
  }

  // Amounts in cents and rates in basis points. Round each annual reward line once.
  const units = (key: Key) => Math.round(Number(data[key]) * 100);
  const warehouse = units("warehouse") * 12;
  const online = units("online") * 12;
  const gas = units("gas") * 12;
  const available = 500000 - units("used");
  const storeReward = Math.round(warehouse / 100);
  const onlineReward = Math.round((online + Math.min(online, 800000)) / 100);
  const gasReward = Math.round((gas + 2 * Math.min(gas, available)) / 100);
  const total = storeReward + onlineReward + gasReward;
  const spend = warehouse + online + gas;
  const other = Math.round(spend * units("rate") / 10000) - units("fee");
  const difference = total - other;

  return <div className={s.grid}>
    <div className={s.panel}>
      <div className={s.line}><h2>Monthly spending</h2><button type="button" onClick={() => setData(initial)}>Reset</button></div>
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
      <div className={s.fields}>
        {field("rate", "Flat cash back")}
        {field("fee", "Annual fee")}
      </div>
      <button type="button" onClick={() => update({ ...initial, online: "0", gas: "0" })}>Try warehouse shopping only →</button>
    </div>
    <div className={s.result}>
      <div aria-live="polite" aria-atomic="true">
        <span className={s.label}>CIBC Costco · Annual cash back</span>
        {ok ? <>
          <div className={s.amount}>{money(total)}</div>
          <h2>{difference === 0 ? "Both cards tie" : (difference > 0 ? "CIBC Costco" : "The flat-rate card") + " leads by " + money(Math.abs(difference))}</h2>
          <p>Based on {money(spend)} in annual Costco purchases.</p>
          <dl>{([["Warehouse", storeReward], ["Costco.ca", onlineReward], ["Costco Gas", gasReward], ["CIBC Costco total", total], ["Flat-rate card after fee", other]] as const).map(([name, value]) =>
            <div key={name} className={s.line}><dt>{name}</dt><dd>{money(value)}</dd></div>)}</dl>
          <p>{online > 800000 || gas > available ? money(Math.max(0, online - 800000) + Math.max(0, gas - available)) + " of online and fuel spending earns 1% above the limits." : "All online and fuel spending fits within the bonus limits."}</p>
          {available < 500000 && <p>{money(available)} of the shared fuel limit is available for Costco Gas.</p>}
        </> : <p>Check your entries, including any other gas or EV spending.</p>}
      </div>
      <Link className={s.cta} href="/credit-cards/cibc-costco" onClick={() => trackGa("costco_review", "costco")}>Read the card review →</Link>
    </div>
  </div>;
}
