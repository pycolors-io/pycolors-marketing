// @vitest-environment node

import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { inspectText } from "../../../../scripts/ui-explorer/contract.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const entry = "app/[locale]/(site)/page.tsx";
// Reviewed homepage inputs. Existing checkout/consent edges stay outside the
// theme teaser and retain their own behavioral tests; no backend source is allowed.
const approved = new Set([
  entry,
  "lib/brand-identity.ts",
  "lib/blocks/catalog.ts",
  "lib/i18n/use-copy.ts",
  "lib/docs/ui-component-groups.ts",
  "lib/i18n/server-copy.ts",
  "lib/i18n/copy-core.ts",
  "lib/i18n/metadata.ts",
  "lib/i18n/navigation.tsx",
  "lib/i18n/routing.ts",
  "components/marketing/home.module.css",
  "components/marketing/framed-page.module.css",
  "app/[locale]/(site)/home-framed.module.css",
  "components/marketing/home-product-mosaic.tsx",
  "components/marketing/home-product-mosaic.module.css",
  "lib/products/home-product-mosaic.ts",
  "components/marketing/home-product-catalog.tsx",
  "components/marketing/catalog-preview-picker.tsx",
  "components/marketing/catalog-preview-picker.module.css",
  "components/marketing/home-product-catalog.module.css",
  "components/marketing/home-catalog-guide.tsx",
  "components/marketing/home-catalog-guide.module.css",
  "components/marketing/home-architecture.tsx",
  "components/marketing/home-architecture.module.css",
  "components/marketing/architecture-map.tsx",
  "components/starters/starter-architecture-map.tsx",
  "components/starters/starter-technology-map.module.css",
  "components/marketing/home-button-example.tsx",
  "components/marketing/home-button-example.module.css",
  "components/marketing/home-starter-editions.tsx",
  "components/marketing/home-starter-editions.module.css",
  "components/docs/copyable-command.tsx",
  "components/docs/docs-article.module.css",
  "components/marketing/faq.tsx",
  "components/marketing/faq.module.css",
  "lib/products/projects-catalog.ts",
  "components/marketing/fibonacci-background.tsx",
  "components/marketing/fibonacci-background.module.css",
  "components/marketing/home-announcement.tsx",
  "lib/marketing-release.ts",
  "lib/marketing-styles.ts",
  "lib/product-style.ts",
  "lib/use-site-style.ts",
  "components/marketing/home-product-journey.tsx",
  "components/marketing/use-scroll-linked-rail.ts",
  "components/marketing/home-system-sequence.tsx",
  "components/marketing/home-system-sequence.module.css",
  "components/marketing/use-home-system-scroll.ts",
  "components/starters/starter-source-docs.tsx",
  "components/starters/starter-source-docs.module.css",
  "components/marketing/presentation.module.css",
  "components/marketing/product-preview-media.tsx",
  "components/marketing/saas-product-showcase.tsx",
  "components/marketing/saas-product-showcase.module.css",
  "components/marketing/product-device-frame.tsx",
  "components/marketing/product-device-frame.module.css",
  "components/marketing/product-light.module.css",
  "lib/products/product-preview-media.ts",
  "components/container.tsx",
  "components/site-button.tsx",
  "components/marketing/cta-panel.tsx",
  "components/marketing/detail-card.tsx",
  "components/marketing/detail-card.module.css",
  "components/marketing/home-product-capture.tsx",
  "components/marketing/product-offer-capture.tsx",
  "components/marketing/product-offer-capture.module.css",
  "components/marketing/page-hero.tsx",
  "components/marketing/graphite-title.tsx",
  "components/marketing/section-header.tsx",
  "components/marketing/section-shell.tsx",
  "components/marketing/product-studio-reference.tsx",
  "components/marketing/product-studio-capture.tsx",
  "components/marketing/tones.ts",
  "components/pricing/buy-starter-pro-button.tsx",
  "components/pricing/checkout-failure-notice.tsx",
  "components/pricing/use-product-checkout.ts",
  "components/pricing/use-checkout-availability.ts",
  "components/seo/json-ld.tsx",
  "lib/analytics.ts",
  "lib/privacy-consent.ts",
  "lib/api/client.ts",
  "lib/api/checkout-navigation.ts",
  "lib/products/public-catalog.ts",
  "lib/products/public-catalog.generated.ts",
  "lib/products/projects-slug.ts",
  "lib/products/starter-pro-mobile-preview.ts",
  "lib/products/starter-pro-services.ts",
  "lib/seo/breadcrumb.ts",
  "lib/seo/website.ts",
  "lib/i18n/routes.ts",
  "lib/version.ts",
  "lib/showcase/product-studio.ts",
]);
const external = new Set([
  "react",
  "next-intl",
  "next-intl/server",
  "next-intl/routing",
  "next",
  "next/link",
  "next/image",
  "next/navigation",
  "next/script",
  "@pycolors/ui",
  "lucide-react",
]);

function inspectGraph(overrides: Readonly<Record<string, string>> = {}) {
  const seen = new Set<string>();
  function visit(file: string) {
    if (seen.has(file)) return;
    if (!approved.has(file)) throw new Error(`Unreviewed input: ${file}`);
    const absolute = resolve(root, file);
    if (realpathSync(absolute) !== absolute) throw new Error("Symlink input");
    seen.add(file);
    const text = overrides[file] ?? readFileSync(absolute, "utf8");
    inspectText(text, file);
    if (file.endsWith(".css")) {
      if (/@import|url\s*\(/i.test(text))
        throw new Error("External stylesheet input");
      return;
    }
    // #419's inspectModule restricts URLs to Explorer-owned resources, so the
    // homepage uses TypeScript traversal plus its shared credential/path check.
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function importFrom(value: ts.Node | undefined) {
      if (!value || !ts.isStringLiteralLike(value))
        throw new Error("Nonliteral import");
      const specifier = value.text;
      if (external.has(specifier)) return;
      if (!specifier.startsWith(".") && !specifier.startsWith("@/"))
        throw new Error(`Unreviewed package: ${specifier}`);
      const base = specifier.startsWith("@/")
        ? specifier.slice(2)
        : relative(root, resolve(dirname(absolute), specifier));
      const target = [base, `${base}.ts`, `${base}.tsx`].find((name) =>
        approved.has(name),
      );
      if (!target) throw new Error(`Unreviewed source: ${specifier}`);
      visit(target);
    }
    function scan(node: ts.Node) {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier
      )
        importFrom(node.moduleSpecifier);
      if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
        const callee = node.expression.getText(source);
        if (
          node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          callee === "require"
        )
          importFrom(node.arguments?.[0]);
        if (["eval", "Function", "import.meta.glob"].includes(callee))
          throw new Error("Dynamic source");
      }
      if (
        (ts.isPropertyAccessExpression(node) ||
          ts.isElementAccessExpression(node)) &&
        ["process", "import.meta"].includes(node.expression.getText(source)) &&
        file !== "lib/api/client.ts"
      )
        throw new Error("Environment access outside the existing API boundary");
      ts.forEachChild(node, scan);
    }
    scan(source);
  }
  visit(entry);
  return seen;
}

describe("homepage ownership and source contract", () => {
  it("resolves the full reviewed graph through public exports without private source", () => {
    expect(inspectGraph()).toEqual(approved);
    const clients = [...approved].filter((file) =>
      /^\s*["']use client["']/.test(readFileSync(resolve(root, file), "utf8")),
    );
    expect(
      [...approved].some((file) =>
        file.startsWith("components/theme-builder/"),
      ),
    ).toBe(false);
    expect(
      [...approved].some((file) =>
        file.startsWith("components/marketing/showcase/"),
      ),
    ).toBe(false);
    expect(clients.sort()).toEqual([
      "components/docs/copyable-command.tsx",
      "components/marketing/home-button-example.tsx",
      "components/marketing/home-product-journey.tsx",
      "components/marketing/home-system-sequence.tsx",
      "components/marketing/use-home-system-scroll.ts",
      "components/marketing/use-scroll-linked-rail.ts",
      "components/pricing/buy-starter-pro-button.tsx",
      "components/pricing/use-checkout-availability.ts",
      "components/pricing/use-product-checkout.ts",
      "lib/i18n/navigation.tsx",
      "lib/use-site-style.ts",
    ]);
  });

  it.each([
    'import "@pycolors/core-db";',
    'export * from "../../starter-pro/app/page";',
    'import "@/content/blocks/private";',
    'import "@pycolors/ui/src/private";',
    'if (false) import("private-registry");',
    'const target = "private"; import(target);',
    "process.env.SECRET;",
  ])("rejects prohibited transitive input: %s", (source) => {
    expect(() => inspectGraph({ "lib/version.ts": source })).toThrow();
  });

  it("keeps literal homepage destinations backed by real routes or documentation", () => {
    const text = readFileSync(resolve(root, entry), "utf8");
    const source = ts.createSourceFile(
      entry,
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const links = new Set<string>();
    function scan(node: ts.Node) {
      if (
        ts.isJsxAttribute(node) &&
        node.name.getText(source) === "href" &&
        node.initializer &&
        ts.isStringLiteral(node.initializer)
      )
        links.add(node.initializer.text);
      if (
        ts.isPropertyAssignment(node) &&
        node.name.getText(source) === "href" &&
        ts.isStringLiteral(node.initializer)
      )
        links.add(node.initializer.text);
      ts.forEachChild(node, scan);
    }
    scan(source);
    expect(links.size).toBeGreaterThan(15);
    for (const href of links) {
      if (!href.startsWith("/")) continue;
      // Fragment targets are exercised by the destination's navigation tests.
      const path = href.split(/[?#]/u)[0]!.replace(/^\//, "");
      const candidates = path.startsWith("docs/")
        ? [`content/${path}.mdx`, `content/${path}/index.mdx`]
        : [
            `app/[locale]/(site)/${path}/page.tsx`,
            `app/(tools)/${path}/page.tsx`,
          ];
      expect(
        candidates.some((file) => existsSync(resolve(root, file))),
        href,
      ).toBe(true);
    }
  });
});
