import { readPrivacyConsent } from "@/lib/privacy-consent";

type MoneyPathEventName =
  | "docs_commercial_link_clicked"
  | "catalog_engagement"
  | "projects_engagement"
  | "checkout_cancel_viewed"
  | "buy_clicked"
  | "checkout_redirect_started"
  | "checkout_redirect_failed"
  | "checkout_success_viewed"
  | "claim_page_viewed"
  | "recovery_page_viewed";

export type PythonDownloadStatus =
  "theme_download_requested" | "plotly_download_requested";

type PythonEngagement = {
  readonly event: "python_engagement";
  readonly status: PythonDownloadStatus | "guide_requested" | "demo_requested";
};

type MoneyPathEvent = PythonEngagement | CommercialEvent;

type CommercialEvent = {
  readonly event: MoneyPathEventName;
  readonly catalogSurface?: string | null;
  readonly entryId?: string | null;
  readonly categoryId?: string | null;
  readonly access?: "free" | "pro" | null;
  readonly accessFilter?: "all" | "free" | "pro" | null;
  readonly packId?: "projects" | null;
  readonly targetProduct?: string | null;
  readonly productSlug?: string | null;
  readonly productName?: string | null;
  readonly page?: string;
  readonly destination?: string;
  readonly status?: string | null;
};

type DataLayerWindow = Window & {
  dataLayer?: MoneyPathEvent[];
};

export function hasAnalyticsConsent() {
  return typeof window !== "undefined" && readPrivacyConsent() === "accepted";
}

export function trackMoneyPathEvent(event: MoneyPathEvent) {
  if (!hasAnalyticsConsent()) {
    return;
  }

  try {
    const targetWindow = window as DataLayerWindow;
    targetWindow.dataLayer = targetWindow.dataLayer ?? [];
    targetWindow.dataLayer.push(event);
  } catch {
    // Analytics must never interrupt checkout or recovery flows.
  }
}
