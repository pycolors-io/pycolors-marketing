// @vitest-environment node
// These contracts inspect source files and do not require a browser DOM.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const startersRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../app/[locale]/(site)/starters",
);

function readPage(path: string) {
  return readFileSync(resolve(startersRoot, path), "utf8");
}

describe("Starter page composition contracts", () => {
  it("uses the canonical Marketing composition layer", () => {
    const pages = [
      readPage("page.tsx"),
      readPage("free/page.tsx"),
      readPage("pro/page.tsx"),
    ];

    for (const page of pages) {
      // Framed pages compose their section headings from the shared framed layout.
      expect(page).toMatch(/MarketingSectionHeader|framed-page\.module\.css/u);
      expect(page).toContain("MarketingCheckItem");
    }
    // Starter Pro lists its stack as a logo row rather than pills.
    for (const page of pages.slice(0, 2))
      expect(page).toContain("MarketingPillList");
  });

  it("keeps the public Starter routes and purchase data source intact", () => {
    expect(readPage("page.tsx")).toMatch(/canonical:\s*['"]\/starters['"]/u);
    expect(readPage("free/page.tsx")).toMatch(
      /canonical:\s*['"]\/starters\/free['"]/u,
    );
    expect(readPage("pro/page.tsx")).toMatch(
      /canonical:\s*['"]\/starters\/pro['"]/u,
    );

    const proPage = readPage("pro/page.tsx");
    expect(proPage).toMatch(
      /PRODUCT_DISPLAY\[["']starter-pro["']\]\.priceLabel/u,
    );
    expect(proPage).toContain("BuyStarterProButton");
    expect(proPage).toContain("INTERNAL.ordersRecover");
  });
});
