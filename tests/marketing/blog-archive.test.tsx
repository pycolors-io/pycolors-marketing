import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { BlogArchive } from "@/components/blog/blog-archive";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";
import type { BlogPost } from "@/types/blog";

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");
vi.mock("@/lib/source", () => ({ blogSource: {} }));

const posts: BlogPost[] = [
  {
    slug: "forms",
    url: "/blog/forms",
    title: "Validation React",
    description: "Prévenir les réponses obsolètes.",
    tags: ["Événements"],
    category: "React",
    date: "2026-11-16",
    author: "PyColors",
  },
  {
    slug: "cache",
    url: "/blog/cache",
    title: "Cache Next.js",
    description: "Stratégies de validation.",
    tags: ["API"],
    category: "Next.js",
    date: "2026-11-08",
    author: "PyColors",
  },
  {
    slug: "actions",
    url: "/blog/actions",
    title: "Actions React",
    description: "Contrôler la validation.",
    tags: ["API"],
    category: "React",
    date: "2026-10-12",
    author: "PyColors",
  },
];

function archive(locale: "en" | "fr" = "en", articles: BlogPost[] = posts) {
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "fr" ? fr : en}
      timeZone="UTC"
    >
      <h2 id="latest-title">Archive</h2>
      <BlogArchive posts={articles} />
    </NextIntlClientProvider>
  );
}

describe("blog archive", () => {
  it("renders all article links in the initial document before the controls are enabled", () => {
    const content = new DOMParser().parseFromString(
      renderToStaticMarkup(archive()),
      "text/html",
    );
    expect(
      Array.from(content.querySelectorAll("article a"), (link) =>
        link.getAttribute("href"),
      ),
    ).toEqual(posts.map((post) => post.url));
    expect(content.querySelector("fieldset")?.disabled).toBe(true);
    expect(content.querySelector("ul")?.getAttribute("aria-labelledby")).toBe(
      "latest-title",
    );
  });

  it.each([
    { locale: "en", search: "Search articles", month: "November 2026" },
    { locale: "fr", search: "Rechercher des articles", month: "novembre 2026" },
  ] as const)(
    "combines categories with accent-insensitive title, summary and tag terms in $locale",
    ({ locale, search, month }) => {
      render(archive(locale));
      const query = screen.getByRole("searchbox", { name: search });
      const category = screen.getByRole("combobox");
      const resultTitles = () =>
        screen
          .getAllByRole("article")
          .map((article) => within(article).getByRole("link").textContent);
      expect(
        within(category)
          .getAllByRole("option")
          .map((option) => option.getAttribute("value")),
      ).toEqual(["", "next.js", "react"]);
      expect(screen.getAllByText(month, { exact: true })).toHaveLength(1);
      fireEvent.change(query, { target: { value: "  VALIDATION    api  " } });
      expect(resultTitles()).toEqual([
        expect.stringContaining("Cache Next.js"),
        expect.stringContaining("Actions React"),
      ]);
      expect(
        screen.getByText(month, { exact: true }).closest("li"),
      ).toContainElement(screen.getByRole("link", { name: "Cache Next.js" }));
      fireEvent.change(category, { target: { value: "react" } });
      expect(resultTitles()).toEqual([
        expect.stringContaining("Actions React"),
      ]);
      expect(screen.getByRole("status")).toHaveTextContent("1 / 3 articles");
      fireEvent.change(query, { target: { value: "evenements obsoletes" } });
      expect(resultTitles()).toEqual([
        expect.stringContaining("Validation React"),
      ]);
    },
  );

  it("announces an empty match and returns focus to search on reset", () => {
    render(archive());
    const search = screen.getByRole("searchbox");
    const category = screen.getByRole("combobox");
    fireEvent.change(category, { target: { value: "next.js" } });
    fireEvent.change(search, { target: { value: "unknown term" } });
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("0 / 3 articles");
    expect(screen.getByText("No articles match these filters.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");
    expect(category).toHaveValue("");
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("expands past six articles natively and searches the whole archive while folded", () => {
    const articles = Array.from({ length: 8 }, (_, index) => ({
      ...posts[0]!,
      title: index === 7 ? "Archived example" : `Entry ${index + 1}`,
      slug: `entry-${index + 1}`,
      url: `/blog/entry-${index + 1}`,
      date: index < 7 ? "2026-11-02" : "2026-10-12",
    }));
    const { container } = render(archive("en", articles));
    const details = container.querySelector("details")!;
    const summary = details.querySelector("summary")!;
    const articlesList = screen.getByRole("list", { name: "Archive" });
    expect(within(articlesList).getAllByRole("listitem")).toHaveLength(6);
    expect(details.open).toBe(false);
    expect(details.querySelectorAll("article")).toHaveLength(2);
    fireEvent.click(summary);
    expect(details.open).toBe(true);
    expect(screen.getAllByText("November 2026")).toHaveLength(1);
    expect(within(details).getByText("October 2026")).toBeVisible();
    expect(
      within(details).getByRole("link", { name: "Archived example" }),
    ).toBeVisible();
    fireEvent.click(summary);
    expect(details.open).toBe(false);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Archived" },
    });
    expect(container.querySelector("details")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Archived example" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "react" },
    });
    expect(container.querySelector("details")).toBeNull();
    expect(screen.getAllByRole("article")).toHaveLength(8);
  });
});
