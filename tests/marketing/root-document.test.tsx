import * as React from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { HeadManagerContext } from "next/dist/shared/lib/head-manager-context.shared-runtime";
import { RootDocument } from "@/components/layout/root-document";
import { standalonePreviewPattern } from "@/lib/blocks/catalog";

vi.mock("@/app/fonts", () => ({
  geistSans: { variable: "font-geist" },
  geistMono: { variable: "font-mono" },
}));
vi.mock("fumadocs-ui/provider/next", () => ({
  RootProvider: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@vercel/analytics/react", () => ({ Analytics: () => null }));
vi.mock("@/components/privacy/privacy-consent-banner", () => ({
  PrivacyConsentBanner: () => null,
}));
vi.mock("@/components/privacy/consent-gated-gtm", () => ({
  ConsentGatedGtm: () => null,
}));

describe("locale root document", () => {
  it.each(["en", "fr"] as const)(
    "renders the site palette on the %s document before scripts execute",
    (locale) => {
      const html = renderToStaticMarkup(
        <RootDocument locale={locale}>
          <main>PyColors</main>
        </RootDocument>,
      );
      const doc = new DOMParser().parseFromString(html, "text/html");
      expect(doc.documentElement.dataset.sitePalette).toBe("graphite");
      expect(doc.documentElement.dataset.siteStyle).toBe("mono");
      expect(doc.documentElement.dataset.marketingStyle).toBe(
        doc.documentElement.dataset.siteStyle,
      );
      const init = doc.head.querySelector('script[src="/site-appearance.js"]');
      expect(init?.getAttribute("blocking")).toBe("render");
      expect(init?.getAttribute("data-standalone-preview-path")).toBe(
        standalonePreviewPattern,
      );
      expect(init?.getAttribute("data-styles")).toBe(
        "mono signature horizon azur",
      );
      expect(init?.getAttribute("data-storage-key")).toBe(
        "pycolors:site-style:v1",
      );
    },
  );

  it("can remount without an executable native-script React warning", async () => {
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const root = createRoot(frame.contentDocument!);
    try {
      await act(async () => {
        root.render(
          <HeadManagerContext.Provider value={{ appDir: true }}>
            <RootDocument locale="fr">
              <main>Contenu français</main>
            </RootDocument>
          </HeadManagerContext.Provider>,
        );
      });
      expect(frame.contentDocument!.documentElement.lang).toBe("fr");
      expect(frame.contentDocument!.documentElement).toHaveClass("font-geist");
      expect(frame.contentDocument!.documentElement).not.toHaveClass("dark");
      expect(frame.contentDocument!.documentElement.style.colorScheme).toBe("");
      expect(frame.contentDocument!.documentElement.dataset.sitePalette).toBe(
        "graphite",
      );
      expect(
        frame.contentDocument!.querySelector(
          'script[type="application/ld+json"]',
        ),
      ).toBeTruthy();
      expect(error.mock.calls.flat().join(" ")).not.toContain(
        "Encountered a script tag",
      );
    } finally {
      await act(async () => root.unmount());
      frame.remove();
      error.mockRestore();
    }
  });
});
