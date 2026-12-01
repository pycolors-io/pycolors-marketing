import { describe, expect, it } from "vitest";
import { BLOCK_CATEGORIES, BLOCKS_CATALOG } from "../../lib/blocks/catalog";
import {
  catalogEntries,
  catalogGroups,
  projectsPackCompositions,
  projectsPackGroups,
} from "../../lib/blocks/discovery";
import { projectsCompositions } from "../../lib/products/projects-catalog";

describe("shared composition catalogue", () => {
  it("keeps every real identity discoverable once in its use category", () => {
    const ids = catalogEntries.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(
      BLOCKS_CATALOG.length + projectsCompositions.length,
    );
    for (const access of ["all", "free", "pro"] as const) {
      const expected = catalogEntries.filter(
        (entry) => access === "all" || entry.access === access,
      );
      const groups = catalogGroups(access);
      expect(groups.map((group) => group.slug)).toEqual(
        BLOCK_CATEGORIES.filter((category) =>
          expected.some((entry) => entry.category === category.slug),
        ).map((category) => category.slug),
      );
      expect(
        groups
          .flatMap((group) => group.entries)
          .map((entry) => entry.id)
          .sort(),
      ).toEqual(expected.map((entry) => entry.id).sort());
    }
  });

  it("uses the pack metadata without exposing licensed source or including premium IDs in the public delivery list", () => {
    const freeIds = new Set<string>(BLOCKS_CATALOG.map((entry) => entry.id));
    expect(projectsPackCompositions).toEqual(projectsCompositions);
    expect(projectsPackGroups.flatMap((group) => group.entries)).toHaveLength(
      projectsCompositions.length,
    );
    const rejectPrivateFields = (value: unknown) => {
      if (typeof value !== "object" || value === null) return;
      for (const [field, child] of Object.entries(value)) {
        expect([
          "content",
          "files",
          "revision",
          "token",
          "downloadUrl",
          "archive",
          "manifest",
        ]).not.toContain(field);
        rejectPrivateFields(child);
      }
    };
    for (const entry of catalogEntries) {
      rejectPrivateFields(entry);
      if (entry.access === "pro") {
        expect(freeIds.has(entry.id)).toBe(false);
        expect(entry).toMatchObject({
          availability: "private-preview",
          pack: "projects",
          preview: "screenshot",
          guideHref: "/docs/guides/projects",
        });
        expect(entry.href).toBe(`/ui-pro/components/${entry.id}`);
        expect(entry.demoHref).toBe(`${entry.href}#preview`);
      } else {
        expect(freeIds.has(entry.id)).toBe(true);
        expect(entry).toMatchObject({
          availability: "public",
          pack: null,
          integration: "copy-source",
          preview: "interactive",
        });
        expect(entry.demoHref).toBe(`/blocks/${entry.id}/preview`);
      }
    }
  });
});
