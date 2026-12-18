"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { trackGa } from "@/lib/gaEvents";
import type { CardRules } from "@/lib/rewards/types";
import { categories, comparePairs } from "./model";
import s from "../tools.module.css";
import p from "./pair.module.css";

const money = (n: number) => n.toLocaleString("en-CA", {style:"currency",currency:"CAD"});
const sample = ["600","300","150","200","500","0"];
const valid = (v: string) => /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(v) && Number(v) <= 1000000;

export default function Pair({ cards }: { cards: CardRules[] }) {
  const [values, setValues] = useState(sample);
  const [keep, setKeep] = useState("");
  const [showPairs,setShowPairs] = useState(false);
  const [points,setPoints] = useState(true);
  const [amex, setAmex] = useState(true);
  const [paid, setPaid] = useState(true);
  const [qc, setQc] = useState(false);
  const [costco, setCostco] = useState(false);
  const started = useRef(false);
  const name = (id: string) => cards.find(c => c.id === id)?.name ?? id;
  const names = (ids: string[]) => ids.map(name).join(" + ");
  const monthly = useMemo(() => values.map(v => valid(v) ? Number(v) : 0), [values]);
  const { allowed, keep: fixed, single, pairs } = useMemo(
    () => comparePairs(cards, monthly, { points, amex, paid, quebec: qc, costco, keep: keep || undefined }),
    [cards, monthly, points, amex, paid, qc, costco, keep]
  );
  const pair = pairs[0];
  const gain = pair ? Math.round((pair.net - single.net) * 100) / 100 : 0;
  const best = pair && gain > 0 ? pair : single;
  const ready = !!single && values.every(valid) && monthly.some(Boolean);
  function reset() {
    setValues(sample); setPoints(true); setKeep(""); setAmex(true); setPaid(true); setQc(false); setCostco(false);
  }
  return <>
    <div className={s.grid}>
      <div className={s.panel} onChange={() => {
        if (!started.current) { started.current = true; trackGa("pair_start","pair"); }
      }}>
        <div className={s.line}><h2>Monthly spending</h2><button type="button" onClick={reset}>Reset</button></div>
        <div className={s.fields}>
          {categories.map(({key,label},i) => <label key={key}>{label} ($)
            <input inputMode="decimal" value={values[i]} aria-invalid={!valid(values[i])}
              onChange={e => setValues(values.map((v,j) => i === j ? e.target.value : v))} />
            {!valid(values[i]) && <small>Use 0 to 1000000, up to two decimals, without commas.</small>}
          </label>)}
        </div>
        <label>Card to keep
          <select value={fixed ?? ""} onChange={e => setKeep(e.target.value)}>
            <option value="">Find the best match</option>
            {allowed.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <div className={p.options}>
          <label><input type="checkbox" checked={points} onChange={e=>setPoints(e.target.checked)}/>Include points cards</label>
          <label><input type="checkbox" checked={amex} onChange={e => setAmex(e.target.checked)}/>Include American Express</label>
          <label><input type="checkbox" checked={paid} onChange={e => setPaid(e.target.checked)}/>Include cards with fees</label>
          <label><input type="checkbox" checked={costco} onChange={e => setCostco(e.target.checked)}/>I have a Costco membership</label>
          <label><input type="checkbox" checked={qc} onChange={e => setQc(e.target.checked)}/>I live in Quebec</label>
        </div>
      </div>
      <div className={s.result}>
        <div aria-live="polite">
          <span className={s.label}>Extra per year with two cards</span>
          {ready ? <>
            <div className={s.amount}>{money(Math.max(0,gain))}</div>
            <h2>{gain > 0 ? "Your highest-earning pair" : "One card is enough"}</h2>
            <div className={p.picks}>{best.ids.map(id =>
              <Link key={id} href={"/credit-cards/"+id} onClick={() => trackGa("pair_review","pair")}>{name(id)} →</Link>)}</div>
            <dl>{([["Rewards before fees",best.gross],["Annual fees", -best.fee || 0],["Net annual rewards",best.net]] as const).map(([name,value]) =>
              <div className={s.line} key={name}><dt>{name}</dt><dd>{money(value)}</dd></div>)}</dl>
            <p>{!fixed ? "Best single card" : "Your selected card"} · {names(single.ids)} earns {money(single.net)} after fees.</p>
            <p>{pairs.length} {pairs.length === 1 ? "pair" : "pairs"} compared across {allowed.length} cards whose terms we have checked. Rogers rates assume no linked service. {points && "Points use the redemption examples below."} Assumes eligible purchases and card acceptance.</p>
          </> : <p>{!single ? "No cards match. Try changing your filters." : values.every(valid) ? "Enter some monthly spending to see your result." : "Check the highlighted amounts."}</p>}
        </div>
        {ready && <a href="#spending-plan" className={s.cta}>See which card to use ↓</a>}
      </div>
    </div>
    {ready && <div className={s.notes} id="spending-plan" style={{scrollMarginTop:100}}>
      <h2>Which card should I use?</h2>
      <p>Annual amounts for a steady monthly budget. Split rows show where a bonus rate runs out.</p>
      {cards.filter(c=>best.ids.includes(c.id) && c.reward==="points").map(c=>
        <p key={c.id}><strong>{c.name}</strong> · {c.valuation ?? (c.id==="amex-green" ? "$10 per 1,000 points toward eligible purchases." : "$10 per 10,000 PC Optimum points in store.")}</p>)}
      {Object.entries(best.choices).map(([id, picked]) => <p key={id}><strong>{name(id)} categories</strong> · {picked.map(k => categories.find(c => c.key === k)?.label ?? k).join(" and ")}</p>)}
      <div className={p.plan}>
        {best.lines.map(({line,card,spend,bps},i) => <div key={i}>
          <strong>{categories[line].label}</strong><span>{name(card)}</span><b>{money(spend)} at {Number((bps/100).toFixed(3))}%</b>
        </div>)}
      </div>
      <details onToggle={event=>setShowPairs(event.currentTarget.open)}><summary>Compare all {pairs.length} pairs after fees</summary>
        {showPairs && pairs.map(row => <div className={p.rank} key={row.ids.join("-")}><span>{names(row.ids)}</span><strong>{money(row.net)}</strong></div>)}
      </details>
    </div>}
  </>;
}
