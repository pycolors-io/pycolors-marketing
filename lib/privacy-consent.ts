export const PRIVACY_CONSENT_KEY = "pycolors_privacy_consent";
export const PRIVACY_SETTINGS_EVENT = "pycolors:privacy-settings";
export type PrivacyConsent = "accepted" | "denied";

let unsavedWithdrawal = false;
let verifiedWritable = false;

export function readPrivacyConsent(): PrivacyConsent | null {
  if (unsavedWithdrawal) return "denied";
  try {
    const storage = globalThis.localStorage;
    const value = storage.getItem(PRIVACY_CONSENT_KEY);
    // A read-only store can retain an acceptance after withdrawal. Check once
    // per document, including a new guide tab, without rewriting the choice.
    if (value === "accepted" && !verifiedWritable) {
      const probe = "pycolors_privacy_consent_check";
      storage.setItem(probe, "");
      storage.removeItem(probe);
      verifiedWritable = true;
    }
    return value === "accepted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function storePrivacyConsent(value: PrivacyConsent) {
  try {
    globalThis.localStorage.setItem(PRIVACY_CONSENT_KEY, value);
    unsavedWithdrawal = false;
    verifiedWritable = true;
  } catch {
    if (value !== "denied") return;
    // A full store may still return a previous acceptance after a reload.
    try {
      globalThis.localStorage.removeItem(PRIVACY_CONSENT_KEY);
    } catch {
      unsavedWithdrawal = true;
    }
  }
}
