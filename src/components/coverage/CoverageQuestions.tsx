"use client";

import { useState } from "react";
import { COPY, evaluateAnswers, type CoverageQuestion } from "@/lib/coverageModel";
import trip from "./trip.module.css";
import styles from "./coverage.module.css";

/*
 * One question at a time, then the verdict, on the calculator's step shell
 * (globals.css .step-* / .result-*). Answers stay in this component's state:
 * nothing is stored or sent. Every fact the verdict refers to is also rendered
 * server-side on the page, so this only picks the result.
 */
export default function CoverageQuestions({ questions }: { questions: CoverageQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [step, setStep] = useState(0);

  const verdict = evaluateAnswers(questions, answers);
  const done = step >= questions.length;
  const question = questions[Math.min(step, questions.length - 1)];
  const progress = (Math.min(step, questions.length) / questions.length) * 100;

  function choose(index: number) {
    setAnswers((prev) => ({ ...prev, [question.id]: index }));
    setStep((s) => s + 1);
  }

  const title = verdict.result === "met" ? COPY.met : verdict.result === "fail" ? COPY.fail : verdict.result === "check" ? COPY.check : COPY.incomplete;

  return (
    <div className={trip.embed}>
      {!done ? (
        <div className={`step-shell step-visible ${styles.qShell}`}>
          <div className="step-progress-bar"><div className="step-progress-fill" style={{ width: `${progress}%` }} /></div>
          <div className="step-count">
            <span className="step-count-current">{step + 1}</span>
            <span className="step-count-sep"> / </span>
            <span className="step-count-total">{questions.length}</span>
          </div>
          <div className="step-icon">{String(step + 1).padStart(2, "0")}</div>
          <h3 className={`step-question ${styles.qText}`} id={`q-${question.id}`}>{question.ask}</h3>
          <div className={trip.choices} role="radiogroup" aria-labelledby={`q-${question.id}`}>
            {question.options.map((option, i) => (
              <button
                type="button"
                key={option.label}
                role="radio"
                aria-checked={answers[question.id] === i}
                className={answers[question.id] === i ? `${trip.choice} ${trip.choiceOn}` : trip.choice}
                onClick={() => choose(i)}
              >
                {option.label}
              </button>
            ))}
          </div>
          {step > 0 ? (
            <div className="step-nav">
              <button type="button" className="step-back" onClick={() => setStep((s) => Math.max(0, s - 1))}>← Back</button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className={`result-shell result-visible ${styles.qShell}`} role="status" aria-live="polite">
          <div className="step-progress-bar"><div className="step-progress-fill" style={{ width: "100%" }} /></div>
          <div className="result-header">
            <div className="result-eyebrow">Your answers, checked against the certificate</div>
            <h3 className={`result-title ${styles.vTitle} ${styles[`v_${verdict.result}`]}`}>{title}</h3>
          </div>
          {verdict.reasons.length ? (
            <ul className={styles.vReasons}>
              {verdict.reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          ) : null}
          {verdict.result === "met" ? (
            <p className={styles.vText}>Based on your answers, the certificate&rsquo;s conditions below appear to be met. Follow the steps under &ldquo;What to do now&rdquo;.</p>
          ) : null}
          <p className={styles.vFoot}>{COPY.footer}</p>
          <div className="step-nav">
            <button type="button" className="step-back" onClick={() => setStep(questions.length - 1)}>← Change my last answer</button>
            <button type="button" className="step-next" onClick={() => { setAnswers({}); setStep(0); }}>Start over</button>
          </div>
        </div>
      )}
    </div>
  );
}
