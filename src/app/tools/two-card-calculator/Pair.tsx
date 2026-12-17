"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { trackGa } from "@/lib/gaEvents";
import { categories, cards, comparePairs } from "./model";
import s from "../tools.module.css";
import p from "./pair.module.css";

const money = (n: number) => (n/100).toLocaleString("en-CA", {style:"currency",currency:"CAD"});
const sample = ["600","300","150","200","500"];
const valid = (v: string) => /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(v) && Number(v) <= 1000000;
const names = (ids: number[]) => ids.map(i => cards[i].name).join(" + ");

export default function Pair() {
  const [values, setValues] = useState(sample);
  const [keep, setKeep] = useState(-1);
  const [amex, setAmex] = useState(true);
  const [paid, setPaid] = useState(true);
  const [qc, setQc] = useState(false);
  const started = useRef(false);
  const allowed = cards.map((_, i) => i).filter(i => (amex || i < 3) && (paid || i !== 4) && (!qc || i !== 1));
  const fixed = allowed.includes(keep) ? keep : -1;
  const budget = values.map(v => valid(v) ? Math.round(Number(v)*100)*12 : 0);
  const { single, pairs } = comparePairs(budget, allowed, fixed, qc);
  const pair = pairs[0];
  const gain = pair.net - single.net;
  const best = gain > 0 ? pair : single;
  const ready = values.every(valid) && budget.some(Boolean);
  function reset() {
    setValues(sample); setKeep(-1); setAmex(true); setPaid(true); setQc(false);
  }
  return <>
    <div className={s.grid}>
      <div className={s.panel} onChange={() => {
        if (!started.current) { started.current = true; trackGa("pair_start","pair"); }
      }}>
        <div className={s.line}><h2>Monthly spending</h2><button type="button" onClick={reset}>Reset</button></div>
        <div className={s.fields}>
          {categories.map((key,i) => <label key={key}>{key} ($)
            <input inputMode="decimal" value={values[i]} aria-invalid={!valid(values[i])}
              onChange={e => setValues(values.map((v,j) => i === j ? e.target.value : v))} />
            {!valid(values[i]) && <small>Use 0 to 1000000, up to two decimals, without commas.</small>}
          </label>)}
        </div>
        <label>Card to keep
          <select value={fixed} onChange={e => setKeep(Number(e.target.value))}>
            <option value={-1}>Find the best match</option>
            {allowed.map(i => <option key={i} value={i}>{cards[i].name}</option>)}
          </select>
        </label>
        <div className={p.options}>
          <label><input type="checkbox" checked={amex} onChange={e => {setAmex(e.target.checked); if (keep >= 3) setKeep(-1);}}/>Include American Express</label>
          <label><input type="checkbox" checked={paid} onChange={e => {setPaid(e.target.checked); if (keep === 4) setKeep(-1);}}/>Include cards with fees</label>
          <label><input type="checkbox" checked={qc} onChange={e => {setQc(e.target.checked); if (keep === 1) setKeep(-1);}}/>I live in Quebec</label>
        </div>
      </div>
      <div className={s.result}>
        <div aria-live="polite">
          <span className={s.label}>Extra per year with two cards</span>
          {ready ? <>
            <div className={s.amount}>{money(Math.max(0,gain))}</div>
            <h2>{gain > 0 ? "Your highest-earning pair" : "One card is enough"}</h2>
            <div className={p.picks}>{best.ids.map(i =>
              <Link key={i} href={"/credit-cards/"+cards[i].id} onClick={() => trackGa("pair_review","pair")}>{cards[i].name} →</Link>)}</div>
            <dl>{([["Cash back before fees",best.gross],["Annual fees", -best.fee || 0],["Net annual rewards",best.net]] as const).map(([name,value]) =>
              <div className={s.line} key={name}><dt>{name}</dt><dd>{money(value)}</dd></div>)}</dl>
            <p>{fixed < 0 ? "Best single card" : "Your selected card"} · {names(single.ids)} earns {money(single.net)} after fees.</p>
            <p>{pairs.length} {pairs.length === 1 ? "pair" : "pairs"} compared across {allowed.length} cash back cards. Assumes eligible purchases and card acceptance.</p>
          </> : <p>{values.every(valid) ? "Enter some monthly spending to see your result." : "Check the highlighted amounts."}</p>}
        </div>
        {ready && <a href="#spending-plan" className={s.cta}>See which card to use ↓</a>}
      </div>
    </div>
    {ready && <div className={s.notes} id="spending-plan" style={{scrollMarginTop:100}}>
      <h2>Which card should I use?</h2>
      <p>Annual amounts for a steady monthly budget. Split rows show where a bonus rate runs out.</p>
      {best.ids.includes(2) && <p><strong>Tangerine categories</strong> · {best.selected.map(i=>categories[i]).join(" and ")}</p>}
      <div className={p.plan}>
        {best.lines.map(({key,card,amount,rate},i) => <div key={i}>
          <strong>{categories[key]}</strong><span>{cards[card].name}</span><b>{money(amount)} at {rate/100}%</b>
        </div>)}
      </div>
      <details><summary>Compare all {pairs.length} pairs after fees</summary>
        {pairs.map(row => <div className={p.rank} key={row.ids.join("-")}><span>{names(row.ids)}</span><strong>{money(row.net)}</strong></div>)}
      </details>
    </div>}
  </>;
}
