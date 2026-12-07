// @vitest-environment node

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { generateMetadata as examplesMetadata } from "@/app/[locale]/(site)/ui/examples/page";
import { generateMetadata as uiMetadata } from "@/app/[locale]/(site)/ui/page";
import { generateMetadata as patternsMetadata } from "@/app/[locale]/(site)/ui/patterns/page";
import { SITE_URL } from "@/lib/seo/website";

const uiRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../app/[locale]/(site)/ui",
);

function readPage(path: string) {
  return readFileSync(resolve(uiRoot, path), "utf8");
}

describe("UI discovery page composition contracts", () => {
  it("uses the canonical Marketing composition layer", () => {
    const pages = [
      readPage("page.tsx"),
      readPage("patterns/page.tsx"),
      readPage("examples/page.tsx"),
    ];

    for (const page of pages) {
      expect(page).toContain("MarketingSectionHeader");
      expect(page).toContain("MarketingCheckItem");
      expect(page).toContain("PageHero");
      expect(page).toContain("UiSectionNav");
      expect(page).not.toMatch(/function (SectionHeader|CheckItem|Pill)\b/u);
    }
  });

  it.each([
    ["/ui", uiMetadata],
    ["/ui/patterns", patternsMetadata],
    ["/ui/examples", examplesMetadata],
  ] as const)(
    "publishes both language versions of %s",
    async (path, metadata) => {
      const english = `${SITE_URL}${path}`;
      const french = `${SITE_URL}/fr${path}`;
      for (const locale of ["en", "fr"] as const) {
        const { alternates } = await metadata({
          params: Promise.resolve({ locale }),
        });
        expect(alternates).toMatchObject({
          canonical: locale === "en" ? path : french,
          languages: { en: english, fr: french, "x-default": english },
        });
      }
    },
  );
});
