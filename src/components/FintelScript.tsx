"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { syncFintelScript, trackFintelPage } from "@/lib/fintelScript";
import { subscribeToConsent } from "@/lib/trackingConsent";

// Loads Fintel Connect's affiliate tracking only after advertising consent.
export default function FintelScript() {
  useEffect(() => {
    syncFintelScript();
    return subscribeToConsent(syncFintelScript);
  }, []);

  const pathname = usePathname();
  useEffect(() => {
    if (pathname) trackFintelPage(pathname);
  }, [pathname]);
  return null;
}
