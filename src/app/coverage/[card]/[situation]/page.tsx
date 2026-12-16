import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import SeoLayout from "@/components/SeoLayout";
import CoverageQuestions from "@/components/coverage/CoverageQuestions";
import CoverageAlternatives from "@/components/coverage/CoverageAlternatives";
import styles from "@/components/coverage/coverage.module.css";
import { getAllCardIds, getCard } from "@/lib/cardDetail";
import { assertCardIdsExist, getAllCoverage, getCoverageBySlug } from "@/lib/coverageFiles";
import { COPY, formatCheckedDate, freshness, situationBySlug, SITUATIONS } from "@/lib/coverageModel";

// Facts come from content/coverage at build time; card name, fee and apply link
// come from card_catalog, refreshed like the card pages.
export const revalidate = 300;

type Params = { card: string; situation: string };

const TRIP_LINK_SITUATIONS = new Set<string>(["emergency-medical", "trip-cancellation", "trip-interruption", "flight-delay", "baggage-delay", "lost-baggage"]);

export async function generateStaticParams(): Promise<Params[]> {
  const files = getAllCoverage();
  assertCardIdsExist(files, await getAllCardIds());
  return files.flatMap((file) => Object.keys(file.coverages).map((situation) => ({ card: file.slug, situation })));
}

async function load(params: Promise<Params>) {
  const { card: slug, situation: situationSlug } = await params;
  if (slug !== slug.toLowerCase()) permanentRedirect(`/coverage/${slug.toLowerCase()}/${situationSlug}`);
  const file = getCoverageBySlug(slug);
  const situation = situationBySlug(situationSlug);
  const entry = situation ? file?.coverages[situation.slug] : undefined;
  if (!file || !situation || !entry) notFound();
  const card = await getCard(file.cardId);
  if (!card) notFound();
  return { file, situation, entry, card };
}

function titleFor(cardName: string, situationName: string, included: boolean) {
  return included
    ? `${cardName} ${situationName.toLowerCase()} coverage: what's covered and what to do`
    : `Does the ${cardName} include ${situationName.toLowerCase()} coverage?`;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { file, situation, entry, card } = await load(params);
  const included = entry.status === "included";
  return {
    title: `${titleFor(card.name, situation.name, included)} | ClearFin`,
    description: included
      ? `${entry.summary} Answer a few questions to see if the conditions are met, plus the claims number and deadlines.`
      : `The ${card.name} certificate doesn't include ${situation.name.toLowerCase()} coverage. See cards that do.`,
    alternates: { canonical: `/coverage/${file.slug}/${situation.slug}` },
  };
}

export default async function CoverageToolPage({ params }: { params: Promise<Params> }) {
  const { file, situation, entry, card } = await load(params);
  const included = entry.status === "included";
  const { stale } = freshness(file.checkedAt, new Date());
  const checked = formatCheckedDate(file.checkedAt);
  const others = SITUATIONS.filter((s) => s.slug !== situation.slug && file.coverages[s.slug]);

  return (
    <SeoLayout
      eyebrow="ClearFin coverage checker"
      title={titleFor(card.name, situation.name, included)}
      subtitle={included ? entry.summary : `No. ${card.name}'s insurance certificate doesn't include ${situation.name.toLowerCase()} coverage.`}
      breadcrumb={[
        { label: "Home", href: "/" },
        { label: "Coverage checker", href: "/coverage" },
        { label: card.name, href: `/coverage/${file.slug}` },
        { label: situation.name, href: `/coverage/${file.slug}/${situation.slug}` },
      ]}
      lastUpdated={checked}
      heroImage={card.img}
      heroImageAlt={card.name}
    >
      <p className={included ? styles.verdictLine : `${styles.verdictLine} ${styles.verdictLineNo}`}>
        {included ? `✓ Included with the ${card.name}` : `✗ Not included with the ${card.name}`}
      </p>

      {included ? (
        <>
          <h2>Check your situation</h2>
          {file.certificate.quebecUrl ? (
            <p className={styles.quebec}>
              {COPY.quebec} <a href={file.certificate.quebecUrl} target="_blank" rel="noopener noreferrer">Quebec certificate</a>
            </p>
          ) : null}
          {stale ? (
            <div className={`${styles.verdict} ${styles.verdict_check}`} role="status">
              <p className={styles.verdictTitle}>{COPY.stale}</p>
              <p>ClearFin last checked this certificate on {checked}, more than a year ago. Read the current certificate or call the number below before relying on it.</p>
            </div>
          ) : (
            <CoverageQuestions questions={entry.questions} />
          )}

          <h2>What to do now</h2>
          <ul className={styles.phones}>
            {entry.claims.phone.map((p) => (
              <li key={p.value}><span>{p.label}</span> <a href={`tel:${p.value.replace(/[^+\d]/g, "")}`}>{p.value}</a></li>
            ))}
          </ul>
          <p><strong>Deadline:</strong> {entry.claims.reportWithin}</p>
          <p><strong>Keep these:</strong></p>
          <ul>{entry.claims.keep.map((item) => <li key={item}>{item}</li>)}</ul>

          <h2>Limits and who is covered</h2>
          <table>
            <tbody>
              {entry.limits.map((l) => <tr key={l.label}><th scope="row">{l.label}</th><td>{l.value}</td></tr>)}
              {entry.waitingPeriod ? <tr><th scope="row">Waiting period</th><td>{entry.waitingPeriod}</td></tr> : null}
              <tr><th scope="row">Who is covered</th><td>{entry.whoIsCovered}</td></tr>
            </tbody>
          </table>

          <h2>Conditions</h2>
          <ul>
            {entry.questions.map((q) => (
              <li key={q.id}>
                <strong>{q.ask}</strong>
                <ul>
                  {q.options.filter((o) => o.why).map((o) => <li key={o.label}>{o.label}: {o.why}</li>)}
                </ul>
              </li>
            ))}
          </ul>

          <h2>Not covered</h2>
          <ul>{entry.exclusions.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      ) : null}

      <h2>Source</h2>
      <p className={styles.source}>
        <a href={file.certificate.url} target="_blank" rel="noopener noreferrer">{file.certificate.title}</a>, {file.certificate.version}.
        {" "}Insurer: {file.certificate.insurer}. {entry.refs}. Checked by ClearFin on {checked}. {COPY.footer}
      </p>

      <CoverageAlternatives
        situation={situation.slug}
        excludeSlug={file.slug}
        max={3}
        heading={included ? `Other cards with ${situation.name.toLowerCase()} coverage` : `Cards that include ${situation.name.toLowerCase()} coverage`}
      />

      {TRIP_LINK_SITUATIONS.has(situation.slug) ? (
        <p><Link href="/coverage/trip-planner">Planning a trip? See how much of it your card covers →</Link></p>
      ) : null}

      <h2>More about this card&rsquo;s coverage</h2>
      <ul className={styles.links}>
        {others.map((s) => (
          <li key={s.slug}><Link href={`/coverage/${file.slug}/${s.slug}`}>{s.name}</Link></li>
        ))}
        <li><Link href={`/coverage/${file.slug}`}>All {card.name} coverage</Link></li>
        <li><Link href={`/coverage/situation/${situation.slug}`}>Every card with {situation.name.toLowerCase()} coverage</Link></li>
      </ul>
    </SeoLayout>
  );
}
