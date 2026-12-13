import { readdirSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { MoneyPathPageEvent } from "@/components/analytics/money-path-event";
import { publicDocsPath } from "@/lib/analytics";
import { publicDocsPaths } from "@/lib/analytics-docs";
import { storePrivacyConsent } from "@/lib/privacy-consent";

const browser = window as Window & { dataLayer?: unknown[] };

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete browser.dataLayer;
});

describe("published Docs paths", () => {
  it.each(["en", "fr"] as const)(
    "matches the public %s MDX pages",
    (locale) => {
      const root = resolve(import.meta.dirname, "../../content/docs");
      const paths: string[] = [];
      for (const file of readdirSync(root, {
        recursive: true,
        encoding: "utf8",
      })) {
        if (
          !file.endsWith(".mdx") ||
          file.endsWith(".fr.mdx") !== (locale === "fr")
        )
          continue;
        const source = readFileSync(resolve(root, file), "utf8");
        const frontmatter = source.split(/^---\s*$/m, 2)[1] ?? "";
        if (/^(?:draft|private):\s*true\b/m.test(frontmatter)) continue;
        const slug = file
          .split(sep)
          .join("/")
          .replace(/(?:\.fr)?\.mdx$/, "");
        const path = `/docs/${slug}`.replace(/\/index$/, "");
        const localized = locale === "fr" ? "/fr" + path : path;
        expect(publicDocsPath(localized)).toBe(localized);
        paths.push(path);
      }
      expect([...publicDocsPaths].sort()).toEqual(paths.sort());
    },
  );

  it("ignores a well-formed but unpublished source even with consent", () => {
    storePrivacyConsent("accepted");
    render(
      <>
        <DocsCommercialLinks
          page="/fr/docs/starter/synthetic-secret"
          locale="fr"
        />
        <a href="/fr/tarifs" onClick={(event) => event.preventDefault()}>
          Tarifs
        </a>
      </>,
    );
    fireEvent.click(screen.getByRole("link"));
    expect(browser.dataLayer).toBeUndefined();
  });
});

describe("consented commercial events", () => {
  it("does not replay the same cancel view when unrelated props change after consent", () => {
    const page = {
      event: "checkout_cancel_viewed",
      page: "/checkout/cancel",
      status: "synthetic",
    } as const;
    const { rerender } = render(<MoneyPathPageEvent {...page} />);
    storePrivacyConsent("accepted");
    rerender(<MoneyPathPageEvent {...{ ...page, status: "unrelated" }} />);
    expect(browser.dataLayer).toBeUndefined();
  });

  it("counts changed views and real remounts once each in Strict Mode", () => {
    storePrivacyConsent("accepted");
    const claim = {
      event: "claim_page_viewed",
      page: "/orders/claim",
      status: "missing_token",
    } as const;
    const unavailable = { ...claim, status: "unavailable" } as const;
    const { rerender, unmount } = render(<MoneyPathPageEvent {...claim} />, {
      reactStrictMode: true,
    });
    rerender(<MoneyPathPageEvent {...claim} />);
    expect(browser.dataLayer).toEqual([claim]);
    rerender(<MoneyPathPageEvent {...unavailable} />);
    rerender(<MoneyPathPageEvent {...claim} />);
    expect(browser.dataLayer).toEqual([claim, unavailable, claim]);
    unmount();
    render(<MoneyPathPageEvent {...claim} />, { reactStrictMode: true });
    expect(browser.dataLayer).toEqual([claim, unavailable, claim, claim]);
  });

  it("never replays a pre-consent view when React restores its effects", () => {
    const checkout = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <MoneyPathPageEvent
          event="checkout_cancel_viewed"
          page="/checkout/cancel"
        />
      </Activity>
    );
    const { rerender } = render(checkout("visible"));
    rerender(checkout("hidden"));
    storePrivacyConsent("accepted");
    rerender(checkout("visible"));
    expect(browser.dataLayer).toBeUndefined();
  });

  it.each([
    ["en", "/pricing", "/docs/starter/upgrade"],
    ["fr", "/fr/tarifs", "/fr/docs/starter/upgrade"],
  ] as const)("records only public paths in %s", (locale, pricing, page) => {
    storePrivacyConsent("accepted");
    const { unmount } = render(
      <>
        <DocsCommercialLinks locale={locale} page="/docs/starter/upgrade" />
        <a
          href={pricing + "/?ref=private#source-licences"}
          onClick={(e) => e.preventDefault()}
        >
          <span>pricing</span>
        </a>
        <a
          href={"https://outside.example" + pricing}
          onClick={(e) => e.preventDefault()}
        >
          external
        </a>
        <a
          href="/orders/claim?token=private"
          onClick={(e) => e.preventDefault()}
        >
          claim
        </a>
      </>,
    );
    for (const text of ["pricing", "external", "claim"])
      fireEvent.click(screen.getByText(text));
    expect(browser.dataLayer).toEqual([
      { event: "docs_commercial_link_clicked", page, destination: pricing },
    ]);
    unmount();
    render(
      <a href={pricing} onClick={(e) => e.preventDefault()}>
        another page
      </a>,
    );
    fireEvent.click(screen.getByText("another page"));
    expect(browser.dataLayer).toHaveLength(1);
  });

  it.each([null, "denied", "accepted"] as const)(
    "respects %s consent on navigation and checkout return",
    (consent) => {
      if (consent) storePrivacyConsent(consent);
      render(
        <>
          <DocsCommercialLinks page="/docs" locale="en" />
          <a href="/starters/mobile" onClick={(e) => e.preventDefault()}>
            Mobile
          </a>
          <MoneyPathPageEvent
            event="checkout_cancel_viewed"
            page="/checkout/cancel"
          />
        </>,
      );
      fireEvent.click(screen.getByText("Mobile"));
      if (consent === "accepted") {
        expect(browser.dataLayer).toEqual([
          { event: "checkout_cancel_viewed", page: "/checkout/cancel" },
          {
            event: "docs_commercial_link_clicked",
            page: "/docs",
            destination: "/starters/mobile",
          },
        ]);
      } else {
        expect(browser.dataLayer).toBeUndefined();
      }
    },
  );
});
