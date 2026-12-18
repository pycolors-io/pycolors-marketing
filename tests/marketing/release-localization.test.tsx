import * as React from "react";
import NextLink from "next/link";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import ChangelogPage from "@/app/[locale]/(site)/changelog/page";
import RoadmapPage from "@/app/[locale]/(site)/roadmap/page";
import { createCopy, messageKey } from "@/lib/i18n/copy-core";
import { localizedHref, type SiteLocale } from "@/lib/i18n/routing";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

const localeState = vi.hoisted(() => ({ value: "en" as SiteLocale }));

vi.mock("@/lib/i18n/use-copy", () => ({
  useCopy: () => copyFor(localeState.value),
}));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: (props: React.ComponentProps<typeof NextLink>) => (
    <NextLink
      {...props}
      href={
        typeof props.href === "string"
          ? localizedHref(props.href, localeState.value)
          : props.href
      }
    />
  ),
}));

function copyFor(locale: SiteLocale) {
  const messages: Record<string, string> = fr.site;
  return createCopy(
    locale,
    Object.assign((key: string) => messages[key] ?? key, {
      has: (key: string) => Object.hasOwn(messages, key),
    }),
  );
}

// Release data is translated dynamically at render time, beyond the literal
// call sites inspected by i18n:check. Require real catalogue entries as well
// as observing the translated page so an English fallback cannot pass.
function frenchFor(original: string) {
  const text = original.replace(/\s+/g, " ").trim();
  const key = messageKey(text);
  const english: Record<string, string> = en.site;
  const french: Record<string, string> = fr.site;
  expect(english[key], `English catalogue: ${text}`).toBe(text);
  expect(french[key], `French catalogue: ${text}`).toBeTruthy();
  return french[key]!;
}

function releaseHistory() {
  return within(
    screen.getByRole("list", {
      name: copyFor(localeState.value)("Release history"),
    }),
  )
    .getAllByRole("article")
    .map((article) => ({
      article,
      id: article.id,
      date: article.querySelector("time")!.getAttribute("datetime"),
    }));
}

describe("Marketing v1.37.0 localized release contract", () => {
  it("renders every new release benefit in French with the same dates, history and Theme Builder destination", () => {
    localeState.value = "en";
    render(<ChangelogPage />);
    const history = releaseHistory();
    const latest = history[0]!.article;
    const builderLink = within(latest).getByRole("link", {
      name: "Open Theme Builder",
    });
    const destinations = [
      "/docs/ui/theming#use-your-colors-in-python",
      "/docs/ui/theming#generate-a-plotly-report",
      "/pages",
      "/docs/guides/projects",
      "/tools/theme-builder/demo#demo=1&brand=2563eb&font=mona-sans&mode=dark&view=marketing",
    ];
    const guideLinks = (article: HTMLElement) =>
      Array.from(article.querySelectorAll("details h3 a"), (a) =>
        a.getAttribute("href"),
      );
    expect(guideLinks(latest)).toEqual(destinations);
    const messages = [
      within(latest).getByRole("heading", { level: 2 }).textContent!,
      latest.querySelector("p")!.textContent!,
      ...Array.from(
        latest.querySelectorAll("h3, li"),
        (node) => node.textContent!,
      ),
      builderLink.textContent!,
    ].map(frenchFor);
    expect(history[0]?.id).toBe("release-v1-37-0");
    expect(history[1]?.id).toBe("release-v1-36-0");
    expect(history[1]?.date).toBe("2026-12-11");
    expect(history[2]?.id).toBe("release-v1-35-0");
    expect(history[2]?.date).toBe("2026-11-27");
    expect(history[0]!.date).toBe("2026-12-18");
    expect(within(latest).getByText("v1.37.0", { exact: true })).toBeVisible();
    expect(builderLink).toHaveAttribute("href", "/tools/theme-builder");

    cleanup();
    localeState.value = "fr";
    render(<ChangelogPage />);
    const localizedHistory = releaseHistory();
    for (const [id, title] of [
      [
        "release-v1-27-0",
        "Une navigation plus claire pour explorer les produits",
      ],
      [
        "release-v1-1-2-pycolors-ui",
        "Améliorations de l’accessibilité de @pycolors/ui",
      ],
      ["release-v1-0-0", "Les fondations de PyColors UI"],
    ] as const) {
      expect(
        screen.getByRole("heading", { name: title }).closest("article"),
      ).toHaveAttribute("id", id);
    }
    expect(localizedHistory.map(({ id, date }) => ({ id, date }))).toEqual(
      history.map(({ id, date }) => ({ id, date })),
    );
    const localizedLatest = localizedHistory[0]!.article;
    expect(guideLinks(localizedLatest)).toEqual(
      destinations.map((href) => localizedHref(href, "fr")),
    );
    expect(
      within(localizedHistory[1]!.article).getByRole("link", {
        name: frenchFor("Explore Kitebase"),
      }),
    ).toHaveAttribute("href", "/fr/templates/kitebase");
    expect(localizedLatest).toHaveTextContent(
      frenchFor("PyColors Marketing v1.37.0 · 18 December 2026"),
    );
    messages.forEach((message) =>
      expect(localizedLatest).toHaveTextContent(message),
    );
    expect(localizedLatest.querySelector("time")).toHaveTextContent(
      new Intl.DateTimeFormat("fr", {
        day: "numeric",
        month: "short",
        year: "numeric",
        weekday: "short",
        timeZone: "UTC",
      }).format(new Date("2026-12-18T00:00:00Z")),
    );
    expect(
      within(localizedLatest).getByRole("link", {
        name: frenchFor("Open Theme Builder"),
      }),
    ).toHaveAttribute("href", "/fr/tools/theme-builder");
  });

  it("translates the December milestone and release row while preserving pending work", () => {
    localeState.value = "en";
    render(<RoadmapPage />);
    const title = "PyColors Marketing v1.37.0";
    const row = screen
      .getByRole("heading", { level: 3, name: title })
      .closest("li")!;
    const milestone = screen.getByText(
      /PyColors Marketing v1\.37\.0, dated 18 December 2026/,
    );
    const messages = [
      title,
      row.querySelector("p")!.textContent!,
      milestone.textContent!,
    ].map(frenchFor);
    const pending = ["Now", "Next"].flatMap((status) =>
      within(screen.getByRole("list", { name: `${status} roadmap items` }))
        .getAllByRole("listitem")
        .map((item) => ({
          title: within(item).getByRole("heading", { level: 3 }).textContent!,
          status,
        })),
    );
    expect(pending).toHaveLength(6);

    cleanup();
    localeState.value = "fr";
    render(<RoadmapPage />);
    expect(screen.getByText(frenchFor("December 2026"))).toBeVisible();
    const localizedRow = screen
      .getByRole("heading", { level: 3, name: frenchFor(title) })
      .closest("li")!;
    messages
      .slice(0, 2)
      .forEach((message) => expect(localizedRow).toHaveTextContent(message));
    expect(screen.getByText(messages[2]!)).toBeVisible();
    expect(within(localizedRow).getByRole("link")).toHaveAttribute(
      "href",
      "/fr/changelog#release-v1-37-0",
    );
    const previous = screen
      .getByRole("heading", {
        level: 3,
        name: "PyColors Marketing v1.36.0",
      })
      .closest("li")!;
    expect(within(previous).getByRole("link")).toHaveAttribute(
      "href",
      "/fr/changelog#release-v1-36-0",
    );
    expect(previous).toHaveTextContent("11 décembre 2026");
    const copy = copyFor("fr");
    expect(copy("Shipped")).toBe("Livré");
    expect(
      within(localizedRow).getByText(copy("Shipped"), { exact: true }),
    ).toBeVisible();
    const november = screen
      .getByText(frenchFor("November 2026"))
      .closest("summary")!;
    expect(november.closest("details")).not.toHaveAttribute("open");
    fireEvent.click(november);
    expect(november.closest("details")).toHaveAttribute("open");
    const buyerGuidance = screen
      .getByRole("heading", {
        level: 3,
        name: frenchFor("Starter Pro buyer FAQ and launch responsibilities"),
      })
      .closest("li")!;
    expect(
      within(buyerGuidance).getByText(copy("Shipped"), { exact: true }),
    ).toBeVisible();
    for (const item of pending) {
      const activeRow = screen
        .getByRole("heading", {
          level: 3,
          name: copy(item.title).replace(/\s+/g, " ").trim(),
        })
        .closest("li")!;
      expect(
        within(activeRow).getByText(copy(item.status), { exact: true }),
      ).toBeVisible();
      expect(
        within(activeRow).queryByText(copy("Shipped"), { exact: true }),
      ).toBeNull();
    }
  });
});
