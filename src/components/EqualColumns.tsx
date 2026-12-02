"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Drop inside a two-column grid (the card page's Welcome offer | How you earn split).
 * Measures both columns; the taller one is cut to the shorter one's height with a
 * fade and a "Show details" button that expands it to full length. Does nothing
 * when the columns are stacked (phones) or when they're already within a few px.
 */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const TOLERANCE = 24; // px — don't clamp for a near-equal pair

export default function EqualColumns() {
  const markerRef = useRef<HTMLSpanElement>(null);
  const [clamp, setClamp] = useState<{ target: HTMLElement; slot: HTMLElement } | null>(null);
  const [expanded, setExpanded] = useState(false);
  const target = clamp?.target ?? null;
  const slot = clamp?.slot ?? null;

  const measure = useCallback(() => {
    const split = markerRef.current?.parentElement;
    if (!split) return;
    const cols = Array.from(split.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains("cardpg-block"),
    );
    // reset before measuring natural heights
    cols.forEach((c) => {
      c.classList.remove("is-clamped");
      c.querySelectorAll(":scope > .cardpg-clamp-ctl").forEach((n) => n.remove());
    });
    const stacked = getComputedStyle(split).gridTemplateColumns.trim().split(/\s+/).length < 2;
    if (cols.length !== 2 || stacked) {
      setClamp(null);
      return;
    }
    const [a, b] = cols;
    const ha = a.offsetHeight;
    const hb = b.offsetHeight;
    if (Math.abs(ha - hb) <= TOLERANCE) {
      setClamp(null);
      return;
    }
    const [tall, short] = ha > hb ? [a, b] : [b, a];
    tall.style.setProperty("--clamp-h", `${short.offsetHeight}px`);
    tall.classList.add("is-clamped");
    // a slot at the end of the tall column for the button (rendered via portal)
    const ctl = document.createElement("div");
    ctl.className = "cardpg-clamp-ctl";
    tall.appendChild(ctl);
    setClamp({ target: tall, slot: ctl });
  }, []);

  useIsoLayoutEffect(() => {
    measure();
    const split = markerRef.current?.parentElement;
    if (!split) return;
    // Re-measure only when the layout width changes (clamping itself changes heights,
    // so watching heights would loop). Images/fonts loading are covered by "load".
    let lastWidth = split.clientWidth;
    const ro = new ResizeObserver(() => {
      if (split.clientWidth === lastWidth) return;
      lastWidth = split.clientWidth;
      if (!split.querySelector(".is-expanded")) measure();
    });
    ro.observe(split);
    window.addEventListener("load", measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    if (!target) return;
    target.classList.toggle("is-expanded", expanded);
  }, [target, expanded]);

  const label = target?.id === "welcome-offer" ? "offer details" : "details";

  return (
    <>
      <span ref={markerRef} hidden />
      {slot
        ? createPortal(
            <button
              type="button"
              className="cardpg-clamp-btn"
              aria-expanded={expanded}
              aria-controls={target?.id}
              onClick={() => {
                if (expanded && target) {
                  // collapsing: keep the column's top in view
                  const top = target.getBoundingClientRect().top + window.scrollY - 100;
                  if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
                }
                setExpanded((e) => !e);
              }}
            >
              {expanded ? "Show less" : `Show ${label}`}
              <span aria-hidden="true" className="cardpg-clamp-chev" />
            </button>,
            slot,
          )
        : null}
    </>
  );
}
