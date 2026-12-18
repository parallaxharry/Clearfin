"use client";

import RewardMethod from "./RewardMethod";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  CardDef, SpendKey, DEFAULT_SPEND, STEPS,
  fmt, fmtReward, fmtRate, getBreakdown,
} from "@/lib/cards";
import { useSpend } from "@/context/SpendContext";
import { useCatalog } from "@/context/CatalogContext";
import { rankCards, qualifiesByIncome, REWARD_MODEL_VERSION } from "@/lib/rewardModel";
import CalculatorPreview from "@/components/CalculatorPreview";
import { trackGa } from "@/lib/gaEvents";
import { trackMetaAction } from "@/lib/metaPixel";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import { getFinlyRebate } from "@/lib/finlyRebates";
import { applyLabel, applyRel } from "@/lib/applyLink";
import { loadCardProfile, saveCardProfile } from "@/lib/savedCardProfile";

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════ */
type ToolState = "gate" | "step" | "result";

// Profile questions shown after the 5 spend questions. Income eligibility is
// matched against issuer-published personal OR household thresholds. Estimated
// credit-score ranges are not used as hard approval filters.
const PROFILE_STEPS = [
  {
    kind: "income" as const,
    icon: "💰",
    question: "What's your personal yearly income?",
    hint: "Before tax. Some cards use a personal-income requirement.",
    min: 0,
    max: 250000,
    sliderStep: 5000,
    unit: "per year",
    money: true,
    presets: [
      { label: "Under $40k", value: 35000 },
      { label: "$60k", value: 60000 },
      { label: "$100k", value: 100000 },
      { label: "$150k+", value: 150000 },
    ],
  },
  {
    kind: "householdIncome" as const,
    icon: "🏠",
    question: "What's your household yearly income?",
    hint: "Combined before-tax household income. If you live alone, use your personal income again.",
    min: 0,
    max: 400000,
    sliderStep: 5000,
    unit: "per year",
    money: true,
    presets: [
      { label: "Under $80k", value: 70000 },
      { label: "$100k", value: 100000 },
      { label: "$150k", value: 150000 },
      { label: "$200k+", value: 200000 },
    ],
  },
];
const TOTAL_STEPS = STEPS.length + PROFILE_STEPS.length;

export default function InteractiveTool({ standalone = false }: { standalone?: boolean }) {
  const { spend, setSpend: onSpendChange } = useSpend();
  const [toolState, setToolState] = useState<ToolState>("gate");
  const [currentStep, setCurrentStep] = useState(0);
  const [stepValue, setStepValue] = useState(STEPS[0].defaultVal);
  const [income, setIncome] = useState(60000);
  const [householdIncome, setHouseholdIncome] = useState(60000);
  const [animDir, setAnimDir] = useState<"in" | "out">("in");
  const [visible, setVisible] = useState(true);
  const [modalCard, setModalCard] = useState<(CardDef & { netValue: number }) | null>(null);

  useEffect(() => {
    if (toolState === "result") trackGa("calculator_complete", "calculator");
  }, [toolState]);

  // Sync stepValue when entering a spend step or when a saved profile is restored.
  useEffect(() => {
    // The displayed slider value must follow the newly selected spending category.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (currentStep < STEPS.length) setStepValue(spend[STEPS[currentStep].key]);
  }, [currentStep, spend]);

  useEffect(() => {
    const saved = loadCardProfile();
    if (!saved) return;
    // Restore browser-only storage after hydration so server/client markup agrees.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIncome(saved.personalIncome);
    setHouseholdIncome(saved.householdIncome);
  }, []);

  useEffect(() => {
    document.body.style.overflow = modalCard ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [modalCard]);

  const transition = useCallback((fn: () => void) => {
    setAnimDir("out");
    setVisible(false);
    setTimeout(() => {
      fn();
      setAnimDir("in");
      setVisible(true);
    }, 280);
  }, []);

  const handlePreset = (val: number) => setStepValue(val);

  const start = (budget?: Record<SpendKey, number>) => {
    if (budget) onSpendChange({ ...budget });
    setCurrentStep(budget ? STEPS.length : 0);
    trackGa("calculator_start", "calculator");
    setToolState("step");
    requestAnimationFrame(() => {
      document.getElementById("tool")?.scrollIntoView({ block: "start" });
    });
  };

  useEffect(() => {
    if (toolState === "step") document.getElementById("calculator-question")?.focus({ preventScroll: true });
  }, [currentStep, toolState]);

  const handleNext = () => {
    if (!visible) return;
    // Spend steps persist their slider value; profile steps bind their own income state.
    if (currentStep < STEPS.length) {
      const key = STEPS[currentStep].key;
      onSpendChange({ ...spend, [key]: stepValue });
    }

    if (currentStep < TOTAL_STEPS - 1) {
      transition(() => setCurrentStep((s) => s + 1));
    } else {
      saveCardProfile({
        version: 1,
        rewardModelVersion: REWARD_MODEL_VERSION,
        spend,
        personalIncome: income,
        householdIncome,
        results: eligibleCards.map((card) => ({ id: card.id, netValue: card.netValue })),
        savedAt: new Date().toISOString(),
      });
      transition(() => {
        setToolState("result");
        trackMetaAction("CalculatorCompleted");
      });
    }
  };

  const handleBack = () => {
    if (!visible) return;
    if (currentStep > 0) {
      transition(() => setCurrentStep((s) => s - 1));
    } else {
      transition(() => setToolState("gate"));
    }
  };

  const handleRestart = () => {
    trackGa("calculator_start", "calculator");
    transition(() => {
      setCurrentStep(0);
      onSpendChange(DEFAULT_SPEND);
      setStepValue(STEPS[0].defaultVal);
      setToolState("step");
    });
  };

  const openModal = (card: CardDef & { netValue: number }) => {
    setModalCard(card);
  };
  const closeModal = () => {
    setModalCard(null);
  };

  /* ── Calculated values ── */
  const totalMonthly = Object.values(spend).reduce((a, b: number) => a + b, 0);
  const annualSpend = totalMonthly * 12;
  const catalog = useCatalog();

  const ranked = useMemo(() => rankCards(spend, catalog), [spend, catalog]);
  const eligibleCards = ranked
    .filter((card) => qualifiesByIncome(catalog[card.id], income, householdIncome));
  const topCards = eligibleCards.slice(0, 3);
  const bestNetValue = topCards[0]?.netValue ?? 0;

  const isSpendStep = currentStep < STEPS.length;
  const step = STEPS[currentStep];
  const profile = PROFILE_STEPS[currentStep - STEPS.length];
  const profileValue = profile?.kind === "income" ? income : householdIncome;
  const setProfileValue = profile?.kind === "income" ? setIncome : setHouseholdIncome;
  const pct = isSpendStep
    ? Math.min((stepValue / step.max) * 100, 100)
    : Math.min(((profileValue - profile.min) / (profile.max - profile.min)) * 100, 100);
  const progress = ((currentStep + 1) / TOTAL_STEPS) * 100;

  return (
    <>
    <section id="tool">
      <div className="section-num">02 / Calculator</div>
      <div className="tool-wrap">
        <div className={`tool-stage${toolState !== "gate" ? " open" : ""}`}>

          {/* ════════════════════════════════
              GATE — locked state
          ════════════════════════════════ */}
          {toolState === "gate" && (
            <div className="tool-gate">
              <div className="gate-copy">
                <div className="gate-eyebrow">{standalone ? <><span>Credit card rewards calculator</span> · Canada</> : <><span>Live calculator</span> · Built for Canada</>}</div>
                <h2 className="gate-title">
                  See what your spending<br />could <span className="ital">earn.</span>
                </h2>
                <p className="gate-sub">
                  {standalone ? "Enter your monthly spending and income estimates to compare cash back and points after annual fees." : "Tell us how you spend and we'll rank eligible Canadian cards by estimated annual rewards after fees. Your assumptions stay visible."}
                </p>
                <button className="gate-btn" onClick={() => start()}>
                  <span className="gate-btn-text">{standalone ? "Calculate my rewards" : "Build my card profile"}</span>
                  <span className="gate-btn-arrow">→</span>
                </button>
                <div className="gate-foot">
                  <span>7 quick questions</span>
                  <span>No signup</span>
                  <span>No card numbers</span>
                </div>
              </div>

              <div className="gate-visual" style={{ minWidth: 0, width: "100%", transform: "none", margin: 0 }}>
                <CalculatorPreview onUseBudget={standalone ? start : undefined} />
              </div>
            </div>
          )}

          {/* ════════════════════════════════
              STEPS — one question at a time
          ════════════════════════════════ */}
          {toolState === "step" && (
            <div className={`step-shell${visible ? " step-visible" : ""} step-${animDir}`}>
              {/* Progress bar */}
              <div className="step-progress-bar">
                <div className="step-progress-fill" style={{ width: `${progress}%` }} />
              </div>

              {/* Step count */}
              <div className="step-count">
                <span className="step-count-current">{currentStep + 1}</span>
                <span className="step-count-sep"> / </span>
                <span className="step-count-total">{TOTAL_STEPS}</span>
              </div>

              {/* Icon + Question */}
              <div className="step-icon">{String(currentStep + 1).padStart(2, "0")}</div>
              <h2 className="step-question" id="calculator-question" tabIndex={-1}>{isSpendStep ? step.question : profile.question}</h2>
              <p className="step-hint">{isSpendStep ? step.hint : profile.hint}{currentStep === TOTAL_STEPS - 1 && " Viewing results saves your profile in this browser."}</p>

              {/* Current value display */}
              <div className="step-amount-display">
                <span className="step-amount-value">
                  {isSpendStep ? fmt(stepValue) : fmt(profileValue)}
                </span>
                <span className="step-amount-label">{isSpendStep ? "per month" : profile.unit}</span>
              </div>

              {/* Slider */}
              <div className="step-slider-wrap">
                <input
                  type="range"
                  aria-labelledby="calculator-question"
                  className="step-slider"
                  min={isSpendStep ? 0 : profile.min}
                  max={isSpendStep ? step.max : profile.max}
                  step={isSpendStep ? 10 : profile.sliderStep}
                  value={isSpendStep ? stepValue : profileValue}
                  style={{ "--pct": `${pct}%` } as React.CSSProperties}
                  onChange={(e) =>
                    isSpendStep ? setStepValue(+e.target.value) : setProfileValue(+e.target.value)
                  }
                />
                <div className="step-slider-labels">
                  <span>{isSpendStep ? "$0" : fmt(profile.min)}</span>
                  <span>{isSpendStep ? fmt(step.max) : `${fmt(profile.max)}+`}</span>
                </div>
              </div>

              {/* Quick presets */}
              <div className="step-presets">
                {(isSpendStep ? step.presets : profile.presets).map((p) => (
                  <button
                    key={p.label}
                    className={`step-preset${
                      (isSpendStep ? stepValue : profileValue) === p.value ? " active" : ""
                    }`}
                    onClick={() =>
                      isSpendStep ? handlePreset(p.value) : setProfileValue(p.value)
                    }
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Nav buttons */}
              <div className="step-nav">
                <button className="step-back" disabled={!visible} onClick={handleBack}>
                  ← Back
                </button>
                <button className="step-next" disabled={!visible} onClick={handleNext}>
                  {currentStep < TOTAL_STEPS - 1 ? "Next →" : "See Results →"}
                </button>
              </div>

              {/* Mini summary of answered steps */}
              {currentStep > 0 && (
                <div className="step-summary">
                  {STEPS.slice(0, currentStep).map((s) => (
                    <span key={s.key} className="step-summary-chip">
                      {s.icon} {fmt(spend[s.key])}/mo
                    </span>
                  ))}
                  {currentStep > STEPS.length && (
                    <span className="step-summary-chip">💰 {fmt(income)}/yr personal</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════
              RESULT — no eligible cards
          ════════════════════════════════ */}
          {toolState === "result" && topCards.length === 0 && (
            <div className={`result-shell${visible ? " result-visible" : ""} result-${animDir}`}>
              <div className="result-header">
                <div className="result-eyebrow">No matches yet</div>
                <h2 className="result-title">
                  No cards match that <span className="ital">income profile</span>.
                </h2>
              </div>
              <p className="step-hint" style={{ textAlign: "center" }}>
                The cards in this result set have issuer-published income requirements above the
                personal and household income values you entered.
              </p>
              <div className="step-nav">
                <button
                  className="step-back"
                  onClick={() =>
                    transition(() => {
                      setCurrentStep(STEPS.length);
                      setToolState("step");
                    })
                  }
                >
                  ← Review income
                </button>
                <button className="step-next" onClick={handleRestart}>
                  Start over →
                </button>
              </div>
            </div>
          )}

          {/* ════════════════════════════════
              RESULT — card recommendation
          ════════════════════════════════ */}
          {toolState === "result" && topCards.length > 0 && (
            <div className={`result-shell${visible ? " result-visible" : ""} result-${animDir}`}>
              {/* Header */}
              <div className="result-header">
                <div className="result-eyebrow">Your personalised analysis</div>
                <h2 className="result-title">
                  <span className="ital">{topCards[0]?.name}</span> could earn you an
                  estimated <span className="result-leak">{fmtReward(bestNetValue)}</span> a year.
                </h2>
              </div>

              {/* Stats row */}
              <div className="result-stats">
                <div className="result-stat">
                  <div className="result-stat-num">{fmt(annualSpend)}</div>
                  <div className="result-stat-label">Annual spend</div>
                </div>
                <div className="result-stat">
                  <div className="result-stat-num">{fmtReward(bestNetValue)}</div>
                  <div className="result-stat-label">Est. rewards / year</div>
                </div>
              </div>

              {/* Recommended cards */}
              <div className="result-cards-head">
                <span>Your recommended card stack</span>
                <span className="result-cards-count">{topCards.length} cards</span>
              </div>
              <div className="result-cards">
                {topCards.map((card, i) => {
                  const topCat = getBreakdown(card, spend).rows.sort((a,b) => b.annual - a.annual)[0];
                  const catLabel: Record<string, string> = {
                    dining: "Dining", grocery: "Groceries", gas: "Gas",
                    travel: "Travel", other: "Shopping",
                  };
                  return (
                    <div
                      className={`result-card${i === 0 ? " result-card-top" : ""}`}
                      key={card.id}
                      onClick={() => openModal(card)}
                      style={{ cursor: "pointer" }}
                    >
                      {i === 0 && <div className="result-card-rank">#1 Best Match</div>}
                      <div className="result-card-left">
                        <div className="result-card-badge">{card.badge}</div>
                        <div className="result-card-name">{card.name}</div>
                        <div className="result-card-issuer">{card.issuer}</div>
                        <div className="result-card-desc">{card.rewardRules ? "Reviewed rates · spending limits included" : "Category estimate · limits excluded"}</div>
                        <div className="result-card-best-for">
                          Best category: {catLabel[topCat.key]} (+{fmtReward(topCat.annual)}/yr)
                        </div>
                      </div>
                      <div className="result-card-right">
                        <div className="result-card-net">{fmtReward(card.netValue)}</div>
                        <div className="result-card-net-label">net/year</div>
                        <div className="result-card-fee">
                          {card.annualFee === 0 ? "No annual fee" : `$${card.annualFee}/yr fee`}
                        </div>
                        <div className="result-card-tap">Tap for details →</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CTA row */}
              <div className="result-cta-row">
                <Link href="/early-access" className="btn-primary">
                  <span>Get Early Access — It&apos;s Free</span>
                  <span className="btn-arrow">→</span>
                </Link>
                <button className="result-restart" onClick={handleRestart}>
                  ← Recalculate
                </button>
              </div>

              {/* Disclaimer */}
              <p className="result-disclaimer">
                Estimates based on publicly available reward rates and issuer-published income
                requirements. Credit-score ranges shown elsewhere on ClearFin are estimates and do
                not determine approval. Reviewed rates include applicable spending limits. Category estimates omit limits. Both exclude welcome offers and fee waivers. Actual rewards and approval depend on issuer terms.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="scroll-hint">
        <span>Scroll · See cards</span>
        <span className="scroll-hint-line" />
      </div>
      <div className="section-divider-bottom" />
    </section>

    {/* ── Card Detail Modal ── */}
    {modalCard && (
      <div className="card-modal-overlay" onClick={closeModal}>
        <div className="card-modal" onClick={(e) => e.stopPropagation()}>
          <button className="card-modal-close" onClick={closeModal}>✕</button>

          {/* Left: details */}
          <div className="card-modal-left">
            <div className="card-modal-badge">{modalCard.badge}</div>
            <h3 className="card-modal-name">{modalCard.name}</h3>
            <div className="card-modal-issuer">{modalCard.issuer}</div>
            <div className="card-modal-net-row">
              <span className="card-modal-net">{fmtReward(modalCard.netValue)}</span>
              <span className="card-modal-net-label">net / year for your spend</span>
            </div>
            {!modalCard.rewardRules && <div className="card-modal-perks">
              {modalCard.perks.map((p, i) => (
                <div className="card-modal-perk" key={i}>
                  <span className="card-modal-perk-dot" aria-hidden="true">✦</span>
                  {p}
                </div>
              ))}
            </div>}

            {/* Calculation breakdown */}
            {(() => {
              const { rows, gross } = getBreakdown(modalCard, spend);
              return (
                <div className="modal-breakdown">
                  <div className="modal-breakdown-label">How we calculated this</div>
                  <div className="modal-bd-table">
                    <div className="modal-bd-head">
                      <span>Category</span>
                      <span>Monthly</span>
                      <span>Rate</span>
                      <span>Yearly</span>
                    </div>
                    {rows.map((r) => (
                      <div key={r.key} className="modal-bd-row">
                        <span className="modal-bd-cat">{r.label}</span>
                        <span className="modal-bd-monthly">{fmt(spend[r.key])}</span>
                        <span className="modal-bd-rate">{spend[r.key] ? fmtRate(r.rate) : "—"}</span>
                        <span className="modal-bd-earn">{fmtReward(r.annual)}</span>
                      </div>
                    ))}
                    <div className="modal-bd-row bd-gross">
                      <span className="modal-bd-cat">Gross rewards</span>
                      <span />
                      <span />
                      <span className="modal-bd-earn">{fmtReward(gross)}</span>
                    </div>
                    <div className="modal-bd-row bd-fee">
                      <span className="modal-bd-cat">Annual fee</span>
                      <span />
                      <span />
                      <span className="modal-bd-earn">
                        {modalCard.annualFee === 0 ? "None" : `-$${modalCard.annualFee}`}
                      </span>
                    </div>
                    <div className="modal-bd-row bd-net">
                      <span className="modal-bd-cat">Net value</span>
                      <span />
                      <span />
                      <span className="modal-bd-earn">{fmtReward(modalCard.netValue)}</span>
                    </div>
                  </div>
                  <RewardMethod card={modalCard} rows={rows} />
                </div>
              );
            })()}

          </div>

          {/* Right: card preview + apply */}
          <div className="card-modal-right">
            <div className="card-modal-spinner">
              <div className="card-modal-spin-front">
                <Image
                  src={modalCard.img}
                  alt={modalCard.name}
                  fill
                  sizes="320px"
                  style={{ objectFit: "cover", borderRadius: "inherit" }}
                />
                <div className="card-modal-sheen" />
              </div>
            </div>
            <AffiliateDisclosure
              compact
              rebates={getFinlyRebate(modalCard.id, modalCard.bankUrl) !== null}
            />
            <a
              href={modalCard.bankUrl}
              target="_blank"
              rel={applyRel(modalCard.bankUrl)}
              className="card-modal-cta"
              onClick={() => {
                trackGa("issuer_click", "calculator");
                trackMetaAction("ApplyClick");
                fetch("/api/track-click", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cardId: modalCard.id }) }).catch(() => {});
              }}
            >
              {applyLabel(modalCard.issuer, modalCard.bankUrl)} →
            </a>
            <Link href={`/credit-cards/${modalCard.id}`} className="card-modal-view">
              View full details
            </Link>
            <div className="card-modal-disclaimer">
              Issuer terms apply. <Link href="/disclosures">How ClearFin makes money</Link>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}