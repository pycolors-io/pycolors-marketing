"use client";

import * as React from "react";
import Script from "next/script";
import {
  PRIVACY_CONSENT_EVENT,
  PRIVACY_CONSENT_KEY,
  readPrivacyConsent,
} from "@/lib/privacy-consent";

export { PRIVACY_CONSENT_KEY } from "@/lib/privacy-consent";

export function ConsentGatedGtm({ gtmId }: { readonly gtmId?: string }) {
  const [hasConsent, setHasConsent] = React.useState(false);

  React.useEffect(() => {
    if (!gtmId) return;

    let granted = false;
    function syncConsent() {
      // Notifications are only hints. Never authorize tags from event data.
      const previous = granted;
      granted = readPrivacyConsent() === "accepted";
      setHasConsent(granted);
      // Removing Next's Script component cannot stop tags already executed.
      if (previous && !granted) globalThis.location.reload();
    }
    function onStorage(event: StorageEvent) {
      if (event.key === PRIVACY_CONSENT_KEY || event.key === null)
        syncConsent();
    }

    syncConsent();
    globalThis.addEventListener(PRIVACY_CONSENT_EVENT, syncConsent);
    globalThis.addEventListener("storage", onStorage);
    globalThis.addEventListener("pageshow", syncConsent);

    return () => {
      globalThis.removeEventListener(PRIVACY_CONSENT_EVENT, syncConsent);
      globalThis.removeEventListener("storage", onStorage);
      globalThis.removeEventListener("pageshow", syncConsent);
    };
  }, [gtmId]);

  if (!gtmId || !hasConsent) {
    return null;
  }

  return (
    <Script
      id="gtm"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${gtmId}');
        `,
      }}
    />
  );
}
