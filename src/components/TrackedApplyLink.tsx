"use client";

import { trackIssuerClick } from "@/lib/gaEvents";
import { applyLabel, applyRel } from "@/lib/applyLink";

interface TrackedApplyLinkProps {
  cardId: string;
  href: string;
  issuer: string;
  className?: string;
}

/**
 * Application CTA. `href` may be a direct issuer application URL or a disclosed
 * affiliate application URL. Official research/source links are stored separately
 * on the card record and must never be inferred from this application URL.
 */
export default function TrackedApplyLink({
  cardId,
  href,
  issuer,
  className = "cardpg-apply",
}: TrackedApplyLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel={applyRel(href)}
      className={className}
      onClick={() => {
        trackIssuerClick(cardId, className === "seo-card-apply" ? "guide" : "card_review");
      }}
    >
      <span>{applyLabel(issuer, href)}</span>
      <span className="cardpg-apply-arrow" aria-hidden="true">
        -&gt;
      </span>
    </a>
  );
}
