import * as React from "react";
import Script from "next/script";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import {
  PrivacyConsentBanner,
  PrivacyConsentSettings,
} from "@/components/privacy/privacy-consent-banner";
import { ConsentGatedGtm } from "@/components/privacy/consent-gated-gtm";
import { trackMoneyPathEvent } from "@/lib/analytics";
import { readPrivacyConsent, storePrivacyConsent } from "@/lib/privacy-consent";

vi.mock("next/script", () => ({
  default: vi.fn(() => <div data-testid="optional-analytics" />),
}));

const consentKey = "pycolors_privacy_consent";

function renderPreferences() {
  const reload = vi.fn();
  vi.stubGlobal("location", { reload });
  const view = render(
    <>
      <PrivacyConsentSettings />
      <ConsentGatedGtm gtmId="GTM-TEST" />
      <PrivacyConsentBanner />
    </>,
  );
  return { ...view, reload };
}

function storageChanged(key: string | null, newValue: string | null) {
  fireEvent(
    window,
    new StorageEvent("storage", { key, newValue, storageArea: localStorage }),
  );
}

function blocked(): never {
  throw new DOMException("Blocked", "SecurityError");
}

beforeEach(() => {
  vi.mocked(Script).mockClear();
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  // A successful write also resets a withdrawal held only in memory.
  storePrivacyConsent("denied");
  localStorage.clear();
});

describe("privacy consent banner", () => {
  it("offers two clear choices and policy links without interrupting page focus", () => {
    const { rerender } = render(
      <>
        <button type="button">Browse components</button>
      </>,
    );
    const pageAction = screen.getByRole("button", {
      name: "Browse components",
    });
    pageAction.focus();
    rerender(
      <>
        <button type="button">Browse components</button>
        <PrivacyConsentBanner />
      </>,
    );
    const banner = screen.getByRole("region", { name: "Cookie preferences" });
    expect(pageAction).toHaveFocus();
    expect(banner).toHaveAccessibleDescription(/Optional Google tags/);
    expect(within(banner).getAllByRole("button")).toHaveLength(2);
    expect(
      within(banner).getByRole("link", { name: "Privacy" }),
    ).toHaveAttribute("href", "/privacy");
    expect(within(banner).getByRole("link", { name: "Terms" })).toHaveAttribute(
      "href",
      "/terms",
    );
    expect(localStorage.getItem(consentKey)).toBeNull();
  });

  it.each(["accepted", "denied"])("respects a saved %s choice", (value) => {
    localStorage.setItem(consentKey, value);
    render(<PrivacyConsentBanner />);
    expect(
      screen.queryByRole("region", { name: "Cookie preferences" }),
    ).not.toBeInTheDocument();
    expect(localStorage.getItem(consentKey)).toBe(value);
  });

  it.each([
    ["Accept optional", "accepted"],
    ["Reject optional", "denied"],
  ])(
    "persists %s and preserves the existing GTM consent gate",
    (label, value) => {
      const dispatch = vi.spyOn(globalThis, "dispatchEvent");
      const { unmount, reload } = renderPreferences();
      expect(
        screen.queryByTestId("optional-analytics"),
      ).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: label }));
      expect(reload).not.toHaveBeenCalled();
      expect(localStorage.getItem(consentKey)).toBe(value);
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "pycolors:privacy-consent",
          detail: { value },
        }),
      );
      expect(
        screen.queryByRole("region", { name: "Cookie preferences" }),
      ).not.toBeInTheDocument();
      if (value === "accepted") {
        expect(screen.getByTestId("optional-analytics")).toBeInTheDocument();
      } else {
        expect(
          screen.queryByTestId("optional-analytics"),
        ).not.toBeInTheDocument();
      }
      unmount();
      render(<PrivacyConsentBanner />);
      expect(
        screen.queryByRole("region", { name: "Cookie preferences" }),
      ).not.toBeInTheDocument();
    },
  );

  it.each(["accepted", "denied"])(
    "can reopen a saved %s choice, reject it and return focus",
    (value) => {
      localStorage.setItem(consentKey, value);
      const { reload } = renderPreferences();
      const manage = screen.getByRole("button", {
        name: "Manage cookie preferences",
      });
      manage.focus();
      fireEvent.click(manage);
      const reject = screen.getByRole("button", { name: "Reject optional" });
      expect(reject).toHaveFocus();
      fireEvent.click(reject);
      expect(localStorage.getItem(consentKey)).toBe("denied");
      expect(
        screen.queryByTestId("optional-analytics"),
      ).not.toBeInTheDocument();
      expect(manage).toHaveFocus();
      expect(reload).toHaveBeenCalledTimes(value === "accepted" ? 1 : 0);
    },
  );

  it.each(["reads and writes", "writes only"])(
    "keeps preferences accessible without loading GTM when storage blocks %s",
    (blockedOperations) => {
      if (blockedOperations === "reads and writes") {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
      }
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
      const dispatch = vi.spyOn(globalThis, "dispatchEvent");
      const { reload } = renderPreferences();
      fireEvent.click(screen.getByRole("button", { name: "Accept optional" }));
      expect(readPrivacyConsent()).toBeNull();
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "pycolors:privacy-consent",
          detail: { value: null },
        }),
      );
      fireEvent.click(
        screen.getByRole("button", { name: "Manage cookie preferences" }),
      );
      expect(
        screen.getByRole("button", { name: "Reject optional" }),
      ).toHaveFocus();
      expect(Script).not.toHaveBeenCalled();
      expect(reload).not.toHaveBeenCalled();
    },
  );

  it("rechecks a verified acceptance when storage becomes read-only", () => {
    storePrivacyConsent("accepted");
    const { reload } = renderPreferences();
    expect(screen.getByTestId("optional-analytics")).toBeInTheDocument();
    const queue: unknown[] = [];
    vi.stubGlobal("dataLayer", queue);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    trackMoneyPathEvent({
      event: "checkout_cancel_viewed",
      page: "/checkout/cancel",
    });
    expect(queue).toHaveLength(0);
    fireEvent.pageShow(window, { persisted: true });
    expect(localStorage.getItem(consentKey)).toBe("accepted");
    expect(readPrivacyConsent()).toBeNull();
    expect(screen.queryByTestId("optional-analytics")).not.toBeInTheDocument();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it.each(["read-only", "full", "silent"])(
    "honors withdrawal when storage is %s",
    (failure) => {
      storePrivacyConsent("accepted");
      const { reload } = renderPreferences();
      expect(screen.getByTestId("optional-analytics")).toBeInTheDocument();
      const fail = failure === "silent" ? () => undefined : blocked;
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(fail);
      if (failure !== "full")
        vi.spyOn(Storage.prototype, "removeItem").mockImplementation(fail);
      expect(readPrivacyConsent()).toBeNull();
      const dispatch = vi.spyOn(globalThis, "dispatchEvent");
      fireEvent.click(
        screen.getByRole("button", { name: "Manage cookie preferences" }),
      );
      fireEvent.click(screen.getByRole("button", { name: "Reject optional" }));
      expect(localStorage.getItem(consentKey)).toBe(
        failure === "full" ? null : "accepted",
      );
      expect(readPrivacyConsent()).toBe("denied");
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "pycolors:privacy-consent",
          detail: { value: "denied" },
        }),
      );
      expect(
        screen.queryByTestId("optional-analytics"),
      ).not.toBeInTheDocument();
      expect(reload).toHaveBeenCalledTimes(1);
    },
  );

  it("rejects a forged acceptance signal when the stored value is invalid", () => {
    localStorage.setItem(consentKey, "invalid");
    const { reload } = renderPreferences();
    fireEvent(
      window,
      new CustomEvent("pycolors:privacy-consent", {
        detail: { value: "accepted" },
      }),
    );
    expect(readPrivacyConsent()).toBeNull();
    expect(Script).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it("ignores storage probes and honors a saved acceptance from another tab", () => {
    localStorage.setItem(consentKey, "denied");
    const { reload } = renderPreferences();
    localStorage.setItem(consentKey, "accepted");
    storageChanged("pycolors_privacy_consent_check", "");
    expect(screen.queryByTestId("optional-analytics")).not.toBeInTheDocument();
    storageChanged(consentKey, "accepted");
    expect(screen.getByTestId("optional-analytics")).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });

  it.each(["withdrawal", "storage clear", "page restoration"])(
    "unmounts GTM and reloads once after %s with a prior acceptance",
    (change) => {
      localStorage.setItem(consentKey, "accepted");
      const { reload } = renderPreferences();
      expect(screen.getByTestId("optional-analytics")).toBeInTheDocument();
      if (change === "storage clear") {
        localStorage.clear();
        storageChanged(null, null);
      } else {
        localStorage.setItem(consentKey, "denied");
        if (change === "withdrawal") storageChanged(consentKey, "denied");
        else fireEvent.pageShow(window, { persisted: true });
      }
      expect(
        screen.queryByTestId("optional-analytics"),
      ).not.toBeInTheDocument();
      expect(reload).toHaveBeenCalledTimes(1);
      fireEvent.pageShow(window, { persisted: true });
      expect(reload).toHaveBeenCalledTimes(1);
    },
  );

  it("has no automated accessibility violations", async () => {
    const { container } = render(<PrivacyConsentBanner />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
