"use client";

import { useState } from "react";
import { COPY, evaluateAnswers, type CoverageQuestion } from "@/lib/coverageModel";
import styles from "./coverage.module.css";

/*
 * One question at a time, then the verdict. Answers stay in this component's
 * state: nothing is stored or sent anywhere. All facts the verdict refers to
 * are also rendered server-side on the page, so this only picks the result.
 */
export default function CoverageQuestions({ questions }: { questions: CoverageQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [step, setStep] = useState(0);

  const verdict = evaluateAnswers(questions, answers);
  const done = step >= questions.length;
  const question = questions[Math.min(step, questions.length - 1)];

  function choose(index: number) {
    setAnswers((prev) => ({ ...prev, [question.id]: index }));
    setStep((s) => s + 1);
  }

  return (
    <div className={styles.flow}>
      <ol className={styles.progress} aria-label="Progress">
        {questions.map((q, i) => (
          <li key={q.id} className={i < step ? styles.progressDone : i === step ? styles.progressNow : undefined} />
        ))}
      </ol>

      {!done ? (
        <fieldset className={styles.question}>
          <legend>
            <span className={styles.qCount}>Question {step + 1} of {questions.length}</span>
            {question.ask}
          </legend>
          <div className={styles.options}>
            {question.options.map((option, i) => (
              <button
                type="button"
                key={option.label}
                className={answers[question.id] === i ? `${styles.option} ${styles.optionChosen}` : styles.option}
                onClick={() => choose(i)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className={`${styles.verdict} ${styles[`verdict_${verdict.result}`]}`} role="status" aria-live="polite">
          <p className={styles.verdictTitle}>
            {verdict.result === "met" ? COPY.met : verdict.result === "fail" ? COPY.fail : verdict.result === "check" ? COPY.check : COPY.incomplete}
          </p>
          {verdict.reasons.length ? (
            <ul>
              {verdict.reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          ) : null}
          {verdict.result === "met" ? <p>Based on your answers, the certificate&rsquo;s conditions below appear to be met. Follow the steps under &ldquo;What to do now&rdquo;.</p> : null}
          <p className={styles.footer}>{COPY.footer}</p>
        </div>
      )}

      {step > 0 ? (
        <div className={styles.nav}>
          <button type="button" className={styles.back} onClick={() => setStep((s) => Math.max(0, Math.min(s, questions.length) - 1))}>
            ← Back
          </button>
          <button type="button" className={styles.back} onClick={() => { setAnswers({}); setStep(0); }}>
            Start over
          </button>
        </div>
      ) : null}
    </div>
  );
}
