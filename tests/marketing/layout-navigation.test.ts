// @vitest-environment node
import { describe, expect, it } from "vitest";
import { messageKey } from "@/lib/i18n/copy-core";
import { RESOURCE_MENU_GROUPS, RESOURCE_MENU_ITEMS } from "@/lib/layout.shared";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

describe("canonical Resources navigation", () => {
  it("groups every resource once in its existing order with two balanced columns", () => {
    expect(RESOURCE_MENU_GROUPS.map((group) => group.title)).toEqual([
      "Explore",
      "Product updates",
    ]);
    expect(RESOURCE_MENU_GROUPS.map((group) => group.items.length)).toEqual([
      4, 4,
    ]);

    const items = RESOURCE_MENU_GROUPS.flatMap((group) => group.items);
    expect(items).toEqual(RESOURCE_MENU_ITEMS);
    expect(items.map((item) => item.label)).toEqual([
      "Demos",
      "UI Explorer",
      "Guides",
      "Services",
      "Blog",
      "Product releases",
      "Changelog",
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
    ).toEqual(["Explorer", "Mises à jour des produits"]);
  });
});
