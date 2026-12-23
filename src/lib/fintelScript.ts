import { MARKETING_CONSENT_KEY, readConsent } from "./trackingConsent";

// Fintel Connect affiliate tracking script (Account Details → Tracking Script).
// It records impressions and appends the current page URL to Fintel links.
export const FINTEL_PUBLISHER_ID = 28948;
export const FINTEL_SCRIPT_SRC = "https://script.cdn.fintelconnect.com/pts.js";

type Fcstat = { (...args: unknown[]): void; q?: unknown[] };

declare global {
  interface Window {
    fcstat?: Fcstat;
  }
}

let loaded = false;
let lastPage: string | null = null;
const OPTIONS = { pageView: true };

function mayTrack() {
  return typeof window !== "undefined"
    && ["clearfin.ca", "www.clearfin.ca"].includes(window.location.hostname)
    && readConsent(MARKETING_CONSENT_KEY) === "granted";
}

export function syncFintelScript() {
  if (typeof window === "undefined") return;
  if (!mayTrack()) {
    // Fintel offers no opt-out call and has already rewritten links on the
    // page, so a reload is the only way to stop it for this visit.
    if (loaded) window.location.reload();
    return;
  }
  if (loaded) return;
  loaded = true;
  lastPage = window.location.pathname;

  // Fintel's supplied inline snippet: queue the publisher ID for pts.js.
  // pts.js expects arguments objects in the queue, exactly as Fintel's snippet pushes them.
  window.fcstat = window.fcstat || function () {
    const fn = window.fcstat as Fcstat;
    // eslint-disable-next-line prefer-rest-params
    (fn.q = fn.q || []).push(arguments);
  };
  // pageView: fire a page view event even on pages without Fintel links (Fintel KB syntax).
  window.fcstat(FINTEL_PUBLISHER_ID, OPTIONS);

  const script = document.createElement("script");
  script.id = "clearfin-fintel";
  script.defer = true;
  script.src = FINTEL_SCRIPT_SRC;
  document.head.appendChild(script);
}

// pts.js runs once when it loads, but ClearFin changes pages without reloading.
// Once loaded it replaces the queue with its real function, and calling that
// again records a page view and tags the Fintel links on the new page.
export function trackFintelPage(pathname: string) {
  if (!loaded || !mayTrack() || pathname === lastPage) return;
  lastPage = pathname;
  const fcstat = window.fcstat;
  if (!fcstat || fcstat.q) return; // not loaded yet: the queued call covers the page it loads on
  fcstat(FINTEL_PUBLISHER_ID, { ...OPTIONS });
}
