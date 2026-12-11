// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BLOCKS_CATALOG } from "@/lib/blocks/catalog";
import { createBlockIntegrationPrompt } from "@/lib/blocks/integration-prompt";

const cases = [
  [
    "data/data-table",
    ["DataTable", "DataTableProps", "DataTableColumn"],
    ["emptyTitle", "state.status", "pagination"],
  ],
  [
    "account/workspace-members",
    ["WorkspaceMembersPanel", "WorkspaceMember", "WorkspaceMembersPanelProps"],
    ["members", "emptyTitle", "id"],
  ],
  [
    "commerce/billing-overview",
    ["BillingOverviewPanel", "BillingOverviewPanelProps"],
    ["planLabel", "planValue"],
  ],
] as const;

describe.each(cases)("%s integration prompt", (id, exports, props) => {
  for (const locale of ["en", "fr"] as const) {
    it(`uses the public source and consumer contracts in ${locale}`, () => {
      const prefix = locale === "fr" ? "/fr" : "";
      const prompt = createBlockIntegrationPrompt(id, locale);
      expect(prompt).not.toBeNull();
      if (!prompt) throw new Error("Missing supported prompt");
      const source = readFileSync(
        new URL(`../../content/blocks/${id}/index.tsx`, import.meta.url),
        "utf8",
      );
      for (const name of exports) {
        expect(prompt).toContain(name);
        expect(source).toMatch(new RegExp(`\\b${name}\\b`));
      }
      for (const prop of props) expect(prompt).toContain(prop);
      expect(prompt).toContain(
        `https://pycolors.io${prefix}/docs/blocks/${id}`,
      );
      expect(prompt).toContain(
        `https://pycolors.io${prefix}/docs/registry/agent-context`,
      );
      expect(prompt).toContain("@pycolors/ui");
      expect(prompt).toContain("@pycolors/tokens/tokens.css");
      expect(prompt).toContain(
        locale === "fr" ? "versions installées" : "installed React",
      );
      expect(prompt).toContain(
        locale === "fr" ? "données fictives" : "fictional data",
      );
      expect(prompt).toContain(locale === "fr" ? "état" : "state");
      expect(prompt).toContain(
        locale === "fr" ? "lint, types, tests" : "lint, type, test",
      );
      expect(prompt).not.toMatch(
        /\.env|process\.env|github\.com|\/api\/|<section|onClick=|\{\{.*?\}\}/,
      );
      expect(prompt.match(/https:\/\/[^\s]+/g)).toHaveLength(2);
      expect(createBlockIntegrationPrompt(id, locale)).toBe(prompt);
    });
  }
});

it("limits prompt generation to the public pilot allowlist", () => {
  expect(
    BLOCKS_CATALOG.filter((block) =>
      createBlockIntegrationPrompt(block.id, "en"),
    )
      .map((block) => block.id)
      .sort(),
  ).toEqual(cases.map(([id]) => id).sort());
});
