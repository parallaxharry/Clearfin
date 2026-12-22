"use client";

import { useEffect } from "react";
import { syncFintelScript } from "@/lib/fintelScript";
import { subscribeToConsent } from "@/lib/trackingConsent";

// Loads Fintel Connect's affiliate tracking only after advertising consent.
export default function FintelScript() {
  useEffect(() => {
    syncFintelScript();
    return subscribeToConsent(syncFintelScript);
  }, []);
  return null;
}
