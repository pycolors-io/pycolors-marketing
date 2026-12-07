// @vitest-environment node

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import layoutSource from "../../app/[locale]/docs/layout.tsx?raw";

const globalStyles = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../app/global.css"),
  "utf8",
);
const docsStyles = readFileSync(
  resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../../components/docs/docs-design.module.css",
  ),
  "utf8",
);

describe("docs layout grid bridge", () => {
  it("keeps Fumadocs page regions exposed to the parent grid", () => {
    expect(layoutSource).toContain('className="docs-shell contents"');
    expect(layoutSource).not.toMatch(/className="docs-shell[^"]*\bw-full\b/);
  });

  it("reserves the fixed docs header once at every breakpoint", () => {
    const docsLayoutStyles = globalStyles.match(
      /#nd-docs-layout\s*\{([^}]+)\}/,
    )?.[1];

    expect(docsLayoutStyles).toContain("padding-top: var(--fd-nav-height)");
    expect(layoutSource).not.toContain(
      "lg:[&_#nd-page]:!pt-[calc(var(--fd-nav-height)+2rem)]",
    );
    expect(layoutSource).not.toContain("lg:[&_#nd-page]:!pt-8");
  });

  it("spans the viewport like Vercel docs and keeps a capped article column", () => {
    // Sidebar and table of contents sit on the viewport edges.
    expect(docsStyles).toMatch(/--site-frame-width:\s*100%/);
    expect(docsStyles).toContain("--fd-layout-width: 100%");
    expect(globalStyles).toMatch(
      /#nd-docs-layout\s*\{[^}]*max-width:\s*var\(--fd-layout-width\)/,
    );
    // The article keeps a reading cap: 52rem by default and the docs content
    // width (64rem) on desktop.
    expect(globalStyles).toMatch(/#nd-page\s*\{[^}]*max-width:\s*52rem/);
    expect(docsStyles).toMatch(/--docs-content-width:\s*64rem/);
    expect(docsStyles).toMatch(
      /:global\(#nd-page\)\s*\{[^}]*max-width:\s*calc\(var\(--docs-content-width\)/,
    );
    expect(docsStyles).not.toMatch(
      /:global\(#nd-page\)\s*\{[^}]*max-width:\s*none/,
    );
  });
});
