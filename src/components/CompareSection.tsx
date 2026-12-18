"use client";

import RewardMethod from "./RewardMethod";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  CardDef, SpendKey,
  fmt, fmtReward, fmtRate, getBreakdown, scoreCard,
} from "@/lib/cards";
import { useSpend } from "@/context/SpendContext";
import { useCatalog } from "@/context/CatalogContext";
import { getModelCards, rankCards } from "@/lib/rewardModel";
import { trackGa } from "@/lib/gaEvents";
import { trackMetaAction } from "@/lib/metaPixel";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import { getFinlyRebate } from "@/lib/finlyRebates";
import { applyLabel, applyRel } from "@/lib/applyLink";

function CardColumn({
  card,
  spend,
  rank,
}: {
  card: CardDef & { netValue: number };
  spend: Record<SpendKey, number>;
  rank: number;
}) {
  const { rows, gross } = getBreakdown(card, spend);
  const isTop = rank === 1;
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className={`cmp-card-col${isTop ? " cmp-col-a" : " cmp-col-b"}`}>
      <div className="cmp-panel-top">
        <div className="cmp-panel-identity">
          <div className="cmp-panel-index">0{rank}</div>
          <div className="card-modal-badge">{card.badge}</div>
          <h3 className="card-modal-name">{card.name}</h3>
          <div className="card-modal-issuer">{card.issuer}</div>
        </div>
        <div className="cmp-card-spinner">
          <div className="cmp-card-spin-front">
            {card.img && !imgErr ? (
              <Image
                src={card.img}
                alt={card.name}
                fill
                sizes="180px"
                style={{ objectFit: "contain", borderRadius: "inherit" }}
                onError={() => setImgErr(true)}
              />
            ) : (
              <div className="cmp-card-img-fallback">{card.issuer}</div>
            )}
            <div className="cmp-card-sheen" />
          </div>
        </div>
      </div>

      <div className="cmp-panel-value">
        <div><span>Estimated net value</span><strong>{fmtReward(card.netValue)}</strong><small>per year after fees</small></div>
        <p>Gross {fmtReward(gross)} <i>−</i> fee {card.annualFee === 0 ? "$0" : fmtReward(card.annualFee)}</p>
      </div>

      <div className="modal-breakdown">
        <div className="modal-breakdown-label">Category earnings</div>
        <div className="modal-bd-table">
          <div className="modal-bd-head">
            <span>Category</span><span>Monthly</span><span>Rate</span><span>Yearly</span>
          </div>
          {rows.map((row) => (
            <div key={row.key} className="modal-bd-row">
              <span className="modal-bd-cat">{row.label}</span>
              <span className="modal-bd-monthly" data-label="Monthly">{fmt(spend[row.key])}</span>
              <span className="modal-bd-rate" data-label="Rate">{spend[row.key] ? fmtRate(row.rate) : "—"}</span>
              <span className="modal-bd-earn" data-label="Yearly">{fmtReward(row.annual)}</span>
            </div>
          ))}
          <div className="modal-bd-row bd-net">
            <span className="modal-bd-cat">Net annual value</span><span /><span />
            <span className="modal-bd-earn">{fmtReward(card.netValue)}</span>
          </div>
        </div>
        <RewardMethod card={card} rows={rows} />
      </div>

      <div className="cmp-panel-actions">
        <AffiliateDisclosure compact rebates={getFinlyRebate(card.id, card.bankUrl) !== null} />
        <a href={card.bankUrl} target="_blank" rel={applyRel(card.bankUrl)} className="card-modal-cta cmp-apply"
          onClick={() => {
            trackGa("issuer_click", "comparison");
            trackMetaAction("ApplyClick");
            fetch("/api/track-click", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({cardId:card.id}) }).catch(() => {});
          }}>
          {applyLabel(card.issuer, card.bankUrl)} →
        </a>
        <Link href={`/credit-cards/${card.id}`} className="card-modal-view cmp-view">View full details</Link>
        <span>Issuer terms apply · <Link href="/disclosures">How ClearFin makes money</Link></span>
      </div>
    </div>
  );
}

function CardSlot({
  selectedId,
  otherSelectedId,
  query,
  isOpen,
  spend,
  onOpen,
  onClose,
  onSelect,
  onClear,
  onQueryChange,
}: {
  selectedId: string | null;
  otherSelectedId: string | null;
  query: string;
  isOpen: boolean;
  spend: Record<SpendKey, number>;
  onOpen: () => void;
  onClose: () => void;
  onSelect: (id: string) => void;
  onClear: () => void;
  onQueryChange: (q: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen, onClose]);

  const catalog = useCatalog();
  const cards = getModelCards(catalog);
  const selectedCard = selectedId ? cards.find((c) => c.id === selectedId) : null;

  const PRIORITY_ISSUERS = [
    "American Express",
    "Scotiabank",
    "BMO",
    "CIBC",
    "RBC",
    "TD Bank",
  ];

  const issuerRank = (issuer: string) => {
    const i = PRIORITY_ISSUERS.indexOf(issuer);
    return i === -1 ? PRIORITY_ISSUERS.length : i;
  };

  const filtered = cards
    .filter((c) => {
      if (c.id === otherSelectedId) return false;
      if (!query) return true;
      const q = query.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      const aHasImg = !!a.img;
      const bHasImg = !!b.img;
      const aRank = issuerRank(a.issuer);
      const bRank = issuerRank(b.issuer);

      // No image always goes to the bottom
      if (aHasImg && !bHasImg) return -1;
      if (!aHasImg && bHasImg) return 1;

      // Both have images or both missing: sort by priority issuer first
      if (aRank !== bRank) return aRank - bRank;

      // Same issuer group: alphabetical by name
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="cmp-slot-wrap" ref={wrapRef}>
      <div
        className={`cmp-slot${selectedCard ? " cmp-slot-filled" : ""}${isOpen ? " cmp-slot-open" : ""}`}
        onClick={() => (isOpen ? onClose() : onOpen())}
      >
        {selectedCard ? (
          <>
            <span className="cmp-slot-name">{selectedCard.name}</span>
            <button
              className="cmp-slot-x"
              aria-label={`Remove ${selectedCard.name}`}
              onClick={(e) => { e.stopPropagation(); onClear(); }}
            >
              ✕
            </button>
          </>
        ) : (
          <span className="cmp-slot-placeholder">
            {isOpen ? "" : "Search cards…"}
          </span>
        )}
      </div>

      {isOpen && (
        <div className="cmp-dropdown">
          <div className="cmp-dropdown-input">
            <span className="cmp-search-icon">⌕</span>
            <input
              ref={inputRef}
              type="text"
              placeholder="Search by card or issuer…"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="cmp-dropdown-list">
            {filtered.length === 0 && (
              <div className="cmp-dropdown-empty">No cards match &ldquo;{query}&rdquo;</div>
            )}
            {filtered.map((c) => (
              <div
                key={c.id}
                className="cmp-dropdown-item"
                onClick={() => { onSelect(c.id); onClose(); }}
              >
                <div className="cmp-di-left">
                  <div className="cmp-di-name">{catalog[c.id]?.name ?? c.name}</div>
                  <div className="cmp-di-issuer">{catalog[c.id]?.issuer ?? c.issuer}</div>
                </div>
                <div className="cmp-di-val">{fmtReward(scoreCard(c, spend))}/yr</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompareSection() {
  const { spend: effectiveSpend } = useSpend();

  const catalog = useCatalog();
  const cards = getModelCards(catalog);
  type Selection = [string | null, string | null];
  const defaultIds = useMemo<Selection>(() => {
    const top = rankCards(effectiveSpend, catalog);
    return [top[0]?.id ?? null, top[1]?.id ?? null];
  }, [effectiveSpend, catalog]);
  // Follow restored budgets until the visitor explicitly picks or clears a card.
  const [selection, setSelection] = useState<Selection | null>(null);
  const selectedIds = selection ?? defaultIds;
  const [queries, setQueries] = useState<[string, string]>(["", ""]);
  const [openSlot, setOpenSlot] = useState<0 | 1 | null>(null);

  // Only count deliberate selections, never the default pair or a page reload.
  const comparisonRequested = useRef(false);
  const appliedUrl = useRef<string | null>(null);
  const previousPair = useRef(selectedIds);
  useEffect(() => {
    const [left, right] = selectedIds;
    const [oldLeft, oldRight] = previousPair.current;
    if (comparisonRequested.current && left && right && left !== right &&
        (left !== oldLeft || right !== oldRight)) {
      trackGa("comparison_complete", "comparison");
    }
    previousPair.current = selectedIds;
    comparisonRequested.current = false;
  }, [selectedIds]);

  // Compare-from-search: ?compare=a,b on page load, and the clearfin:compare
  // event when the palette is used while this section is already mounted.
  useEffect(() => {
    const apply = (ids: string[], requested = false) => {
      const valid = ids.filter((id) => getModelCards(catalog).some((c) => c.id === id)).slice(0, 2);
      comparisonRequested.current = requested && valid.length > 0;
      if (valid.length === 2) setSelection([valid[0], valid[1]]);
      else if (valid.length === 1) setSelection((prev) => [valid[0], (prev ?? defaultIds).find(id => id !== valid[0]) ?? null]);
    };
    const fromUrl = new URLSearchParams(window.location.search).get("compare");
    if (fromUrl && appliedUrl.current !== fromUrl) {
      appliedUrl.current = fromUrl;
      apply(fromUrl.split(","));
    }
    const onCompare = (e: Event) => {
      const ids = (e as CustomEvent<{ ids?: string[] }>).detail?.ids;
      if (ids) apply(ids, true);
    };
    window.addEventListener("clearfin:compare", onCompare);
    return () => window.removeEventListener("clearfin:compare", onCompare);
  }, [catalog, defaultIds]);

  const selectCard = (slot: 0 | 1, id: string) => {
    comparisonRequested.current = true;
    if (selectedIds[slot] !== id && selectedIds[slot === 0 ? 1 : 0]) {
      trackMetaAction("CardComparison");
    }
    setSelection((prev) => {
      const next: [string | null, string | null] = [...(prev ?? defaultIds)] as [string | null, string | null];
      next[slot] = id;
      return next;
    });
    setQueries((prev) => {
      const next: [string, string] = [...prev] as [string, string];
      next[slot] = "";
      return next;
    });
  };

  const clearSlot = (slot: 0 | 1) => {
    setSelection((prev) => {
      const next: [string | null, string | null] = [...(prev ?? defaultIds)] as [string | null, string | null];
      next[slot] = null;
      return next;
    });
    setOpenSlot(slot);
  };

  const scoredCards = selectedIds.map((id) => {
    if (!id) return null;
    const card = cards.find((c) => c.id === id);
    if (!card) return null;
    return { ...card, netValue: scoreCard(card, effectiveSpend) };
  }) as [(CardDef & { netValue: number }) | null, (CardDef & { netValue: number }) | null];

  return (
    <section id="compare">
      <div className="section-num">04 / Compare Cards</div>
      <div className="cmp-wrap">

        {/* Header */}
        <div className="cmp-header">
          <div className="cmp-eyebrow">Side-by-side card analysis</div>
          <h2 className="cmp-title">
            Which card puts <span className="ital">more</span> back in your wallet?
          </h2>
          <p className="cmp-sub">
            Choose two cards and ClearFin will calculate the stronger fit for your spending.
            We use your calculator spending or a sample budget. Compare includes all income levels.
          </p>
        </div>

        {/* Selectors */}
        <div className="cmp-selector-row">
          <CardSlot
            selectedId={selectedIds[0]}
            otherSelectedId={selectedIds[1]}
            query={queries[0]}
            isOpen={openSlot === 0}
            spend={effectiveSpend}
            onOpen={() => setOpenSlot(0)}
            onClose={() => setOpenSlot(null)}
            onSelect={(id) => selectCard(0, id)}
            onClear={() => clearSlot(0)}
            onQueryChange={(q) =>
              setQueries((prev) => [q, prev[1]])
            }
          />

          <div className="cmp-vs">vs</div>

          <CardSlot
            selectedId={selectedIds[1]}
            otherSelectedId={selectedIds[0]}
            query={queries[1]}
            isOpen={openSlot === 1}
            spend={effectiveSpend}
            onOpen={() => setOpenSlot(1)}
            onClose={() => setOpenSlot(null)}
            onSelect={(id) => selectCard(1, id)}
            onClear={() => clearSlot(1)}
            onQueryChange={(q) =>
              setQueries((prev) => [prev[0], q])
            }
          />
        </div>

        {/* Comparison grid */}
        <div className="cmp-grid">
          {([0, 1] as const).map((i) => {
            const card = scoredCards[i];
            if (!card) {
              return (
                <div key={i} className="cmp-empty-col">
                  <div className="cmp-empty-inner">
                    <div className="cmp-empty-num">0{i + 1}</div>
                    <div className="cmp-empty-text">
                      Click above to pick<br />a card to compare
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <CardColumn key={card.id} card={card} spend={effectiveSpend} rank={i + 1} />
            );
          })}
        </div>

        <p className="cmp-disclaimer-foot">
          Points and miles are shown as estimated cash value using publicly available reward rates.
          Reviewed rates include applicable spending limits. Category estimates omit limits. Both exclude welcome offers and fee waivers. Actual rewards may vary · ClearFin is independent of card issuers ·{" "}
          <a href="/credit-card-rewards-canada-guide">View our methodology</a>
        </p>
      </div>
      <div className="section-divider-bottom" />
    </section>
  );
}
