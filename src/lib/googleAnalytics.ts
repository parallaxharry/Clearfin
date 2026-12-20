import { ANALYTICS_CONSENT_KEY, readConsent } from "./trackingConsent";

const ids = ["G-7E7SRWHXL4", "G-5TSNQK9G8P"];
let loading = false;
let ready = false;
let configured = false;
let enabled = false;

function allowed() {
  return readConsent(ANALYTICS_CONSENT_KEY) === "granted";
}

function removeCookies() {
  try {
    for (const item of document.cookie.split(";")) {
      const name = item.trim().split("=")[0];
      if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
      const expired = name + "=; Max-Age=0; Path=/";
      document.cookie = expired;
      document.cookie = expired + "; Domain=clearfin.ca";
    }
  } catch {
    // Cookie storage can be unavailable even when scripts are allowed.
  }
}

export function syncGoogleAnalytics() {
  const grant = allowed();
  for (const id of ids) Reflect.set(window, "ga-disable-" + id, !grant);
  if (!grant) {
    if (enabled) {
      enabled = false;
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
    }
    removeCookies();
    return;
  }
  if (enabled || loading) return;

  if (!ready) {
    loading = true;
    window.dataLayer = window.dataLayer || [];
    // Google expects an arguments object, not an array.
    window.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "denied", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + ids[0];
    tag.onload = () => {
      loading = false;
      ready = true;
      syncGoogleAnalytics();
    };
    tag.onerror = () => {
      loading = false;
      tag.remove();
    };
    document.head.appendChild(tag);
    return;
  }

  enabled = true;
  window.gtag?.("consent", "update", { analytics_storage: "granted" });
  if (!configured) {
    configured = true;
    window.gtag?.("js", new Date());
    for (const id of ids) window.gtag?.("config", id);
  }
}

export function analyticsReady() {
  return enabled && allowed();
}
