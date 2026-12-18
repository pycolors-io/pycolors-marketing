// @vitest-environment node
import { describe, expect, it } from "vitest";
import { messageKey } from "@/lib/i18n/copy-core";
import {
  PRIMARY_NAV_ITEMS,
  PRODUCT_MENU_GROUPS,
  PRODUCT_MENU_QUICK_LINKS,
  PRODUCT_MENU_DEMO,
  RESOURCE_MENU_GROUPS,
  RESOURCE_MENU_ITEMS,
} from "@/lib/layout.shared";
import clientKeys from "@/messages/client-keys.json";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

describe("canonical Resources navigation", () => {
  it("groups every resource once in its existing order with two balanced columns", () => {
    expect(RESOURCE_MENU_GROUPS.map((group) => group.title)).toEqual([
      "Learn",
      "Follow",
    ]);
    expect(RESOURCE_MENU_GROUPS.map((group) => group.items.length)).toEqual([
      4, 4,
    ]);

    const items = RESOURCE_MENU_GROUPS.flatMap((group) => group.items);
    expect(items).toEqual(RESOURCE_MENU_ITEMS);
    expect(items.map((item) => item.label)).toEqual([
      "Docs",
      "Guides",
      "UI Explorer",
      "Demos",
      "Blog",
      "Changelog",
      "Product releases",
      "Roadmap",
    ]);
    expect(new Set(items.map((item) => item.href)).size).toBe(items.length);
  });

  it("uses existing English and French translations for both group headings", () => {
    const titles = RESOURCE_MENU_GROUPS.map((group) => group.title);
    expect(
      titles.map((title) => en.site[messageKey(title) as keyof typeof en.site]),
    ).toEqual(titles);
    expect(
      titles.map((title) => fr.site[messageKey(title) as keyof typeof fr.site]),
    ).toEqual(["Apprendre", "Suivre"]);
  });
});

describe("product family navigation", () => {
  it("preserves the main bar and groups the four shortcuts separately from the demo", () => {
    expect(PRIMARY_NAV_ITEMS.map(({ label }) => label)).toEqual([
      "Products",
      "Docs",
      "Resources",
      "Pricing",
    ]);
    expect(PRODUCT_MENU_GROUPS.map(({ id }) => id)).toEqual([
      "starters",
      "ui",
      "templates",
    ]);
    expect(
      PRODUCT_MENU_QUICK_LINKS.map(({ label, href }) => [label, href]),
    ).toEqual([
      ["Compare Starters", "/starters"],
      ["Examples", "/ui/examples"],
      ["Theme Builder", "/tools/theme-builder"],
      ["Compare Products", "/pricing"],
    ]);
    expect(PRODUCT_MENU_DEMO).toEqual({
      label: "Starter Pro Demo",
      href: "/demo#demo-pro",
    });
  });

  it("ships both languages to the client and keeps the commercial family names", () => {
    const labels = [
      ...PRIMARY_NAV_ITEMS.map(({ label }) => label),
      ...PRODUCT_MENU_GROUPS.flatMap(({ title, items }) => [
        title,
        ...items.flatMap(({ label, description }) => [label, description]),
      ]),
      ...PRODUCT_MENU_QUICK_LINKS.flatMap(({ label, hint }) =>
        hint ? [label, hint] : [label],
      ),
      PRODUCT_MENU_DEMO.label,
    ];
    const french = (value: string) =>
      fr.site[messageKey(value) as keyof typeof fr.site];
    for (const label of labels) {
      const key = messageKey(label);
      expect(clientKeys, label).toContain(key);
      expect(en.site[key as keyof typeof en.site]).toBe(label);
      expect(french(label), label).toBeTruthy();
    }
    expect(PRIMARY_NAV_ITEMS.map(({ label }) => french(label))).toEqual([
      "Produits",
      "Documentation",
      "Ressources",
      "Tarifs",
    ]);
    expect(PRODUCT_MENU_GROUPS.map(({ title }) => french(title))).toEqual([
      "PyColors Starters",
      "PyColors UI",
      "PyColors Templates",
    ]);
    expect(french("Projects · UI Pro")).toBe("Projects · UI Pro");
  });
});
