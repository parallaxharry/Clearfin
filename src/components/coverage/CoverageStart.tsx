"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./start.module.css";

/*
 * Start of the coverage checker: two quick picks on one screen
 * (what went wrong + which card), then straight to that card's answer.
 * Every choice is a real link in the HTML, so the pages stay crawlable;
 * with JavaScript a click selects instead of navigating.
 */

type Item = { href: string; label: string; img?: string; slug?: string };
type Provider = { name: string; items: Item[] };
type Situation = { slug: string; label: string; href: string };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function CoverageStart({ providers, situations, showTrip }: { providers: Provider[]; situations: Situation[]; showTrip: boolean }) {
  const router = useRouter();
  const [situation, setSituation] = useState<Situation | null>(null);
  const [card, setCard] = useState<Item | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const allCards = useMemo(() => providers.flatMap((p) => p.items.map((it) => ({ ...it, issuer: p.name }))), [providers]);
  const matches = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return allCards.filter((c) => words.every((w) => norm(`${c.issuer} ${c.label}`).includes(w))).slice(0, 8);
  }, [query, allCards]);

  const go = (s: Situation | null, c: Item | null) => {
    if (s && c) router.push(`/coverage/${c.slug}/${s.slug}`);
  };
  const pickSituation = (e: React.MouseEvent, s: Situation) => {
    e.preventDefault();
    setSituation(s);
    go(s, card);
  };
  const pickCard = (e: React.MouseEvent, c: Item) => {
    e.preventDefault();
    setCard(c);
    setQuery("");
    go(situation, c);
  };

  const cardButton = (c: Item) => (
    <Link key={c.href} href={c.href} className={styles.cardPick} onClick={(e) => pickCard(e, c)}>
      {c.img ? <span className={styles.cardArt}><Image src={c.img} alt="" fill sizes="64px" style={{ objectFit: "contain" }} /></span> : null}
      <span>{c.label}</span>
    </Link>
  );

  return (
    <div className={styles.start}>
      <section className={styles.step} aria-labelledby="step-what">
        <h2 id="step-what" className={styles.stepTitle}><span className={styles.num}>1</span>What went wrong?</h2>
        <div className={styles.chips}>
          {situations.map((s) => (
            <Link
              key={s.slug}
              href={s.href}
              className={situation?.slug === s.slug ? `${styles.chip} ${styles.chipOn}` : styles.chip}
              aria-pressed={situation?.slug === s.slug}
              onClick={(e) => pickSituation(e, s)}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.step} aria-labelledby="step-card">
        <h2 id="step-card" className={styles.stepTitle}><span className={styles.num}>2</span>Which card do you have?</h2>

        {card ? (
          <div className={styles.chosen}>
            {card.img ? <span className={styles.cardArt}><Image src={card.img} alt="" fill sizes="64px" style={{ objectFit: "contain" }} /></span> : null}
            <strong>{card.label}</strong>
            <button type="button" className={styles.change} onClick={() => setCard(null)}>Change</button>
          </div>
        ) : (
          <>
            <label className={styles.search}>
              <span className="sr-only">Search for your card</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
              <input
                type="search"
                placeholder="Type your card, e.g. Cobalt or Avion"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
            </label>
            {query.trim() ? (
              <div className={styles.cardGrid} aria-live="polite">
                {matches.length ? matches.map(cardButton) : <p className={styles.none}>No card matches &ldquo;{query}&rdquo;. Try the bank name instead.</p>}
              </div>
            ) : null}

            <p className={styles.or}>or tap your bank</p>
            <div className={styles.chips}>
              {providers.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  className={provider === p.name ? `${styles.chip} ${styles.chipOn}` : styles.chip}
                  aria-expanded={provider === p.name}
                  aria-controls={`bank-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => setProvider(provider === p.name ? null : p.name)}
                >
                  {p.name}
                </button>
              ))}
            </div>
            {providers.map((p) => (
              <div
                key={p.name}
                id={`bank-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className={styles.cardGrid}
                hidden={provider !== p.name}
              >
                {p.items.map(cardButton)}
              </div>
            ))}
          </>
        )}
      </section>

      {card && !situation ? (
        <p className={styles.hint}>
          Now pick what went wrong above, or{" "}
          <Link href={card.href}>see everything the {card.label} covers →</Link>
        </p>
      ) : null}
      {situation && !card ? <p className={styles.hint}>Now pick your card and you&rsquo;ll go straight to the answer.</p> : null}

      {showTrip ? (
        <Link href="/coverage/trip-planner" className={styles.tripBar}>
          <span>
            <strong>Planning a trip instead?</strong>
            <small>See how many days and dollars your card covers before you go.</small>
          </span>
          <span className={styles.tripArrow} aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}
