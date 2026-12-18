export const PRIVACY_CONSENT_KEY = "pycolors_privacy_consent";
export const PRIVACY_SETTINGS_EVENT = "pycolors:privacy-settings";
export const PRIVACY_CONSENT_EVENT = "pycolors:privacy-consent";
export type PrivacyConsent = "accepted" | "denied";

let unsavedWithdrawal = false;

export function readPrivacyConsent(): PrivacyConsent | null {
  if (unsavedWithdrawal) return "denied";
  try {
    const storage = globalThis.localStorage;
    const value = storage.getItem(PRIVACY_CONSENT_KEY);
    // Storage can become read-only during a visit. Never refresh the choice
    // itself, which could overwrite a withdrawal from another tab.
    if (value === "accepted") {
      const probe = "pycolors_privacy_consent_check";
      storage.setItem(probe, "");
      const written = storage.getItem(probe) === "";
      storage.removeItem(probe);
      if (!written || storage.getItem(probe) !== null) return null;
      if (storage.getItem(PRIVACY_CONSENT_KEY) !== value) return null;
    }
    return value === "accepted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function storePrivacyConsent(
  value: PrivacyConsent,
): PrivacyConsent | null {
  try {
    globalThis.localStorage.setItem(PRIVACY_CONSENT_KEY, value);
    unsavedWithdrawal = false;
    if (readPrivacyConsent() === value) return value;
  } catch {
    // An attempted write is not evidence of consent.
  }
  if (value !== "denied") return null;
  // Keep the refusal effective even if the storage API silently ignores writes.
  unsavedWithdrawal = true;
  try {
    globalThis.localStorage.removeItem(PRIVACY_CONSENT_KEY);
  } catch {
    // The in-memory refusal still applies to this document.
  }
  return "denied";
}
