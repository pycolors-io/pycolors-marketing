import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BlockCategoryPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/[locale]/(site)/blocks/[category]/page";
import { BLOCK_CATEGORIES } from "@/lib/blocks/catalog";

function route(category: string, access?: string | string[]) {
  return {
    params: Promise.resolve({ category, locale: "en" as const }),
    searchParams: Promise.resolve({ access }),
  };
}

async function categoryDocument(category: string, access?: string | string[]) {
  const page = await BlockCategoryPage(route(category, access));
  return new DOMParser().parseFromString(
    renderToStaticMarkup(page),
    "text/html",
  );
}

describe("Block category pages", () => {
  it("uses the registered families and returns not-found for unknown slugs", async () => {
    expect(generateStaticParams().map(({ category }) => category)).toEqual(
      BLOCK_CATEGORIES.map(({ slug }) => slug),
    );
    await expect(BlockCategoryPage(route("missing-family"))).rejects.toThrow(
      "404",
    );
    await expect(generateMetadata(route("missing-family"))).rejects.toThrow(
      "404",
    );
  });

  it("opens the public Data table first and keeps every card within its family", async () => {
    const doc = await categoryDocument("data");
    const cards = [...doc.querySelectorAll("article[data-catalog-id]")];
    expect(cards[0]?.id).toBe("block-data-table");
    expect(cards[0]?.getAttribute("data-category-example")).toBe("lead");
    expect(cards[0]?.querySelector("h3 a")?.textContent?.trim()).toBe(
      "Data table",
    );
    expect(
      cards.every(
        (card) => card.getAttribute("data-catalog-category") === "data",
      ),
    ).toBe(true);
    expect(
      doc.querySelectorAll('[data-catalog-access="pro"]').length,
    ).toBeGreaterThan(0);
  });

  it("preserves access on navigation and keeps Pro cards out of public source actions", async () => {
    const doc = await categoryDocument("data", "pro");
    expect(doc.querySelector('article[data-catalog-access="free"]')).toBeNull();
    expect(doc.querySelector('[data-catalog-action="source"]')).toBeNull();
    expect(doc.querySelector('[data-catalog-action="product"]')).toBeTruthy();
    expect(
      doc
        .querySelector('a[data-catalog-category="account"]')
        ?.getAttribute("href"),
    ).toBe("/blocks/account?access=pro");
    expect(
      doc
        .querySelector('a[data-catalog-category="auth"]')
        ?.getAttribute("href"),
    ).toBe("/blocks/auth");
    expect(
      doc.querySelector('a[href="/blocks?access=pro#block-catalog"]'),
    ).toBeTruthy();
  });

  it("recovers an unavailable access tier without mixing in other families", async () => {
    const doc = await categoryDocument("auth", "pro");
    expect(doc.querySelector("article[data-catalog-id]")).toBeNull();
    expect(doc.body.textContent).toContain(
      "No compositions match this filter.",
    );
    expect(
      doc.querySelector(
        '[data-catalog-action="filter"][href="/blocks/auth#category-results"]',
      ),
    ).toBeTruthy();
  });
});
