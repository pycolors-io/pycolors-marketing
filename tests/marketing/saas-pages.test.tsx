import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Gallery, {
  generateMetadata as galleryMetadata,
} from "@/app/[locale]/(site)/pages/page";
import Page, {
  generateMetadata,
  generateStaticParams,
} from "@/app/[locale]/(site)/pages/[slug]/page";
import { catalogEntries } from "@/lib/blocks/discovery";
import * as downloads from "@/lib/blocks/download";
import { readBlockSource } from "@/lib/blocks/source.server";
import { createCopy } from "@/lib/i18n/copy-core";
import type { SiteLocale } from "@/lib/i18n/routing";
import { gallery, pageForBlock, saasPages } from "@/lib/saas-pages";
import { SITE_URL } from "@/lib/seo/website";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");
vi.unmock("@/lib/i18n/navigation");
vi.mock("@/lib/i18n/server-copy", () => ({
  getCopy: async (locale: SiteLocale) => copy(locale),
}));
vi.mock("@/components/saas-pages/page-preview", () => ({
  PagePreview: () => null,
}));
vi.mock("fumadocs-ui/components/dynamic-codeblock", () => ({
  DynamicCodeBlock: ({ code }: { code: string }) => <pre>{code}</pre>,
}));

const routes = {
  "saas-dashboard": {
    lead: "data/data-table",
    guide: "/docs/guides/projects",
    destination: "/ui-pro/projects#preview",
  },
  "team-management": {
    lead: "account/workspace-members",
    guide: "/docs/guides/workspace-invitations",
    destination: "https://demo.example/demo?destination=%2Fadmin",
  },
  billing: {
    lead: "commerce/billing-overview",
    guide: "/docs/starter-pro/billing-testing",
    destination: "https://demo.example/demo?destination=%2Fbilling",
  },
} as const;

function copy(locale: SiteLocale) {
  const messages: Record<string, string> = locale === "fr" ? fr.site : en.site;
  const translate = Object.assign((key: string) => messages[key] ?? key, {
    has: (key: string) => Object.hasOwn(messages, key),
  });
  return createCopy(locale, translate);
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("only links lead Blocks to the three public page routes", () => {
  expect(generateStaticParams()).toEqual(
    Object.keys(routes).map((slug) => ({ slug })),
  );
  for (const [slug, { lead }] of Object.entries(routes)) {
    expect(pageForBlock(lead)?.slug).toBe(slug);
  }
  expect(pageForBlock("app-shells/responsive-sidebar")).toBeUndefined();
  expect(pageForBlock("auth/sign-in")).toBeUndefined();
});

it("returns a 404 for an unknown page and its metadata", async () => {
  const params = Promise.resolve({ locale: "en", slug: "unknown" });
  await expect(Page({ params })).rejects.toThrow(
    "NEXT_HTTP_ERROR_FALLBACK;404",
  );
  await expect(generateMetadata({ params })).rejects.toThrow(
    "NEXT_HTTP_ERROR_FALLBACK;404",
  );
});

describe.each(["en", "fr"] as const)("%s SaaS pages", (locale) => {
  const t = copy(locale);
  const prefix = locale === "fr" ? "/fr" : "";

  function show(children: ReactNode) {
    return render(
      <NextIntlClientProvider
        locale={locale}
        messages={locale === "fr" ? fr : en}
        timeZone="UTC"
      >
        {children}
      </NextIntlClientProvider>,
    );
  }

  function checkMetadata(
    metadata: Metadata,
    path: string,
    page: typeof gallery | (typeof saasPages)[number],
  ) {
    const canonical = SITE_URL + prefix + path;
    expect(metadata.alternates).toEqual({
      canonical,
      languages: {
        en: SITE_URL + path,
        fr: SITE_URL + "/fr" + path,
        "x-default": SITE_URL + path,
      },
    });
    expect(metadata.title).toBe(t(page.seoTitle));
    expect(metadata.description).toBe(t(page.description));
    expect(metadata.openGraph).toMatchObject({
      url: canonical,
      title: metadata.title,
    });
    if (locale === "fr") {
      expect(metadata.title).not.toBe(page.seoTitle);
      expect(metadata.description).not.toBe(page.description);
    }
  }

  it("shows a localized gallery with exact public Block counts", async () => {
    show(<Gallery />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      t(gallery.title),
    );
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
    for (const page of saasPages) {
      const card = screen
        .getByRole("heading", { level: 2, name: t(page.title) })
        .closest("a");
      expect(card).toHaveAttribute("href", prefix + "/pages/" + page.slug);
      expect(card).toHaveTextContent(t("Free"));
      expect(card).toHaveTextContent(
        t("{value0} Blocks", { value0: page.blocks.length }),
      );
      expect(card).toHaveTextContent(t(page.description));
    }
    checkMetadata(
      await galleryMetadata({ params: Promise.resolve({ locale }) }),
      "/pages",
      gallery,
    );
  });

  it.each(saasPages)(
    "links $slug to public Blocks, its guide and product",
    async (page) => {
      vi.stubEnv(
        "NEXT_PUBLIC_STARTER_PRO_DEMO_URL",
        "https://demo.example/demo",
      );
      const route = routes[page.slug];
      const params = Promise.resolve({ locale, slug: page.slug });
      const { container } = show(await Page({ params }));
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        t(page.title),
      );
      expect(
        screen.getByRole("link", { name: t(gallery.title) }),
      ).toHaveAttribute("href", prefix + "/pages");
      expect(
        screen.getByRole("link", { name: t("Integration guide") }),
      ).toHaveAttribute("href", prefix + route.guide);
      expect(
        screen.getByRole("link", { name: t(page.action) }),
      ).toHaveAttribute("href", t.href(route.destination));
      checkMetadata(
        await generateMetadata({ params }),
        "/pages/" + page.slug,
        page,
      );

      const rows = container.querySelectorAll<HTMLElement>("[data-catalog-id]");
      expect(Array.from(rows, (row) => row.dataset.catalogId)).toEqual(
        page.blocks,
      );
      for (const row of rows) {
        const entry = catalogEntries.find(
          (item) => item.id === row.dataset.catalogId,
        );
        if (entry?.access !== "free") throw new Error("Non-public Block");
        const block = within(row);
        expect(
          block.getByRole("link", { name: t("Documentation") }),
        ).toHaveAttribute("href", prefix + entry.guideHref);
        expect(block.getByRole("link", { name: t("Preview") })).toHaveAttribute(
          "href",
          prefix + entry.demoHref,
        );
        const toggle = block.getByRole("button", { name: t("Code & ZIP") });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        if (entry.id !== route.lead) continue;

        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(
          block.getByRole("button", { name: t("Copy prompt") }),
        ).toBeEnabled();
        const source = readBlockSource(entry.block);
        const code = await block.findByRole("region", {
          name: t("Source code: {value0}", { value0: "index.tsx" }),
        });
        expect(code.textContent).toBe(source.files[0].content);
        expect(
          block.getByRole("button", { name: t("Copy file") }),
        ).toBeEnabled();

        // Capture the real ZIP at the browser save boundary.
        const save = vi.fn();
        vi.spyOn(downloads, "downloadBlockSource").mockImplementation((files) =>
          save(downloads.createBlockArchive(files)),
        );
        fireEvent.click(
          block.getByRole("button", {
            name: t("Download complete block as ZIP"),
          }),
        );
        await waitFor(() => expect(save).toHaveBeenCalledOnce());
        expect(save).toHaveBeenCalledWith(downloads.createBlockArchive(source));
        fireEvent.click(toggle);
        expect(code).not.toBeInTheDocument();
      }
    },
  );
});
