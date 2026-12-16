"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./start.module.css";

/*
 * Start of the coverage checker: two big choices (by card / by what happened),
 * the list for the chosen one, then a full-width bar to the trip planner.
 * Both lists are in the HTML (hidden until chosen) so their links are crawlable;
 * <noscript> shows them to visitors without JavaScript.
 */

type Item = { href: string; label: string; img?: string };
type Choice = "card" | "situation";

const CardIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="11" width="38" height="26" rx="4" /><path d="M5 19h38" strokeWidth="5" /><path d="M11 30h9" /></svg>
);
const TripIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 7h22a3 3 0 0 1 3 3v30a3 3 0 0 1-3 3H12z" /><path d="M12 7l20-3v3" /><path d="M20.5 30.5l4-4m0 0l6.5-6.5m-6.5 6.5l-6-2.5 2-2 6.5 1m-2.5 3.5l2.5 6-2 2-1-6.5" /></svg>
);

function List({ items, id, hidden, label }: { items: Item[]; id: string; hidden: boolean; label: string }) {
  return (
    <ul id={id} className={styles.list} hidden={hidden} aria-label={label}>
      {items.map((it) => (
        <li key={it.href}>
          <Link href={it.href} className={styles.item}>
            {it.img ? <span className={styles.itemArt}><Image src={it.img} alt="" fill sizes="96px" style={{ objectFit: "contain" }} /></span> : null}
            <span>{it.label}</span>
            <span aria-hidden="true" className={styles.arrow}>→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function CoverageStart({ cards, situations, showTrip }: { cards: Item[]; situations: Item[]; showTrip: boolean }) {
  const [open, setOpen] = useState<Choice | null>(null);
  const box = (choice: Choice, title: string, sub: string, icon: React.ReactNode) => (
    <button
      type="button"
      className={open === choice ? `${styles.box} ${styles.boxOn}` : styles.box}
      aria-expanded={open === choice}
      aria-controls={`start-${choice}`}
      onClick={() => setOpen(open === choice ? null : choice)}
    >
      <span className={styles.icon}>{icon}</span>
      <strong>{title}</strong>
      <small>{sub}</small>
    </button>
  );

  return (
    <div className={styles.start}>
      <div className={styles.boxes}>
        {box("card", "Pick your card", "See every coverage on it", <CardIcon />)}
        {box("situation", "What went wrong", "Delay, lost bag, medical, phone…", <TripIcon />)}
      </div>

      <List items={cards} id="start-card" hidden={open !== "card"} label="Cards" />
      <List items={situations} id="start-situation" hidden={open !== "situation"} label="What went wrong" />
      <noscript>
        <List items={cards} id="start-card-nojs" hidden={false} label="Cards" />
        <List items={situations} id="start-situation-nojs" hidden={false} label="What went wrong" />
      </noscript>

      {showTrip ? (
        <Link href="/coverage/trip-planner" className={styles.tripBar}>
          <span>
            <strong>Check my trip</strong>
            <small>Planning travel? See how many days and dollars your card covers.</small>
          </span>
          <span className={styles.tripArrow} aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}
