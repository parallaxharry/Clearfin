"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { trackGa } from "@/lib/gaEvents";
import { stores, rankFinder } from "./model";
import type { CardRules } from "@/lib/rewards/types";
import s from "../tools.module.css";
import p from "./finder.module.css";

const sample = ["200",null,"400","150",null,null,null,null];
const money = (n:number) => n.toLocaleString("en-CA",{style:"currency",currency:"CAD"});
const valid = (v:string) => /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(v) && Number(v) <= 1000000;

export default function Finder({ cards }: { cards: CardRules[] }) {
  const [values,setValues] = useState<(string|null)[]>(sample);
  const [walmart,setWalmart] = useState(false);
  const [expanded,setExpanded] = useState(false);
  const [points,setPoints] = useState(true);
  const [paid,setPaid] = useState(true);
  const started = useRef(false);
  function edit() {
    if (!started.current) { started.current = true; trackGa("grocery_start","grocery"); }
  }
  function update(i:number, value:string|null) {
    edit();
    setValues(values.map((v,j) => i === j ? value : v));
    if (i === 1 && value === null) setWalmart(false);
  }
  function reset(clear:boolean) {
    setValues(clear ? stores.map(() => null) : sample);
    setExpanded(false); setWalmart(false); setPoints(true); setPaid(true);
  }
  const ok = values.every(v => v === null || valid(v));
  const monthly = values.map(v => v && valid(v) ? Number(v) : 0);
  const total = monthly.reduce((sum, n) => sum + n, 0);
  const valuesById = new Map(cards.map(card=>[card.id,card.valuation]));
  const results = rankFinder(cards, monthly, { walmart, points, paid });
  const top = results[0];
  const free = results.find(card => !card.fee);
  const winners = results.filter(card => card.net === top.net);
  return <div className={s.grid}>
    <div className={s.panel}>
      <div className={s.line}><h2>Where do you shop?</h2><button type="button" onClick={() => reset(true)}>Clear all</button></div>
      <a className={p.jump} href="#grocery-results">Jump to results ↓</a>
      <div className={p.choices} role="group" aria-label="Select stores">
        {stores.map(({name},i) => <button type="button" key={name} aria-pressed={values[i] !== null}
          onClick={() => update(i, values[i] === null ? "0" : null)}>
          <span aria-hidden="true">{values[i] === null ? "+" : "✓"}</span> {name}</button>)}
      </div>
      {values.some(v => v !== null) && <div className={p.fields}>
        {values.map((v,i) => v === null ? null : <label key={stores[i].id}>{stores[i].name} ($/month)
          <input inputMode="decimal" value={v} onFocus={e=>e.target.select()} aria-invalid={!valid(v)}
            onChange={e=>update(i,e.target.value)} />
          {!valid(v) && <small>Enter 0 to 1000000 with up to two decimals and no commas.</small>}
        </label>)}
      </div>}
      <div className={p.options} onChange={edit}>
        {values[1] !== null && <label><input type="checkbox" checked={walmart} onChange={e=>setWalmart(e.target.checked)} />My Walmart purchases post as groceries</label>}
        <label><input type="checkbox" checked={points} onChange={e=>setPoints(e.target.checked)} />Include points cards</label>
        <label><input type="checkbox" checked={paid} onChange={e=>setPaid(e.target.checked)} />Include cards with annual fees</label>
      </div>
      <button type="button" className={s.sample} onClick={()=>reset(false)}>Restore sample budget</button>
    </div>
    <div id="grocery-results" className={s.result} style={{scrollMarginTop:100}}>
      <div aria-live="polite">
        <span className={s.label}>Estimated annual value after fees</span>
        {ok && total > 0 && top ? <>
          <div className={s.amount}>{money(top.net)}</div>
          <h2>{winners.length > 1 ? winners.length + " cards tie for first" : top.name}</h2>
          {top.fee > 0 && free && <p><strong>{money(top.net - free.net)} more per year</strong> than the top no-fee option, {free.name}.</p>}
          <p>{money(total)} a month in stores, compared across Mastercard, Visa and Amex cards. Only accepted purchases earn rewards. Rogers rates assume no linked service.</p>
          <div className={p.ranks}>
            {(expanded ? results : results.slice(0,5)).map(card => <div key={card.id}>
              <Link href={"/credit-cards/"+card.id} onClick={()=>trackGa("grocery_review","grocery")}>{card.name} →</Link>
              <strong>{money(card.net)}</strong>
              <small>{card.reward === "points" ? valuesById.get(card.id) ?? "Points value" : "Cash back"} · {card.fee ? money(card.fee) + " fee deducted" : "No annual fee"}{card.refused.length > 0 && <> · Not accepted at {card.refused.join(", ")}</>}</small>
            </div>)}
          </div>
          {results.length > 5 && <button type="button" aria-expanded={expanded} className={s.cta} onClick={()=>setExpanded(!expanded)}>{expanded ? "Show top 5" : "See all "+results.length+" cards"}</button>}
        </> : <p>{ok ? "Select a store and enter your monthly spending to compare cards." : "Check the highlighted amounts."}</p>}
      </div>
      {ok && total > 0 && <details className={p.info}><summary>How each card earns</summary>
        {results.map(card => <p key={card.id}><strong>{card.name}</strong> · {valuesById.get(card.id)} {card.notes.join(" ")}</p>)}</details>}
    </div>
  </div>;
}
