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
  "lib/products/projects-catalog.ts",
  "components/marketing/home-announcement.tsx",
  "components/marketing/home-directories.tsx",
  "lib/marketing-release.ts",
  "components/marketing/presentation.module.css",
  "components/marketing/saas-product-showcase.tsx",
  "components/marketing/saas-product-showcase.module.css",
  "components/marketing/product-device-frame.tsx",
  "components/marketing/product-device-frame.module.css",
  "lib/products/product-preview-media.ts",
  "components/container.tsx",
  "components/site-button.tsx",
  "components/marketing/cta-panel.tsx",
  "components/marketing/home-bento-spotlight.tsx",
  "components/brand/pycolors-mark.tsx",
  "components/brand/pycolors-mark.module.css",
  "lib/brand-identity.ts",
  "components/marketing/home-mosaic.tsx",
  "components/marketing/home-mosaic.module.css",
  "components/marketing/tones.ts",
  "components/pricing/buy-starter-pro-button.tsx",
  "components/pricing/checkout-failure-notice.tsx",
  "components/pricing/use-product-checkout.ts",
  "components/pricing/use-checkout-availability.ts",
  "components/seo/json-ld.tsx",
  "lib/analytics.ts",
  "lib/analytics-contract.ts",
  "lib/analytics-docs.ts",
  "lib/blocks/measurement.ts",
  "lib/privacy-consent.ts",
  "lib/api/client.ts",
  "lib/api/checkout-navigation.ts",
  "lib/products/kitebase.ts",
  "lib/products/public-catalog.ts",
  "lib/products/public-catalog.generated.ts",
  "lib/products/projects-slug.ts",
  "lib/products/starter-pro-mobile-preview.ts",
  "lib/products/starter-pro-services.ts",
  "lib/seo/breadcrumb.ts",
  "lib/seo/website.ts",
  "lib/i18n/routes.ts",
  "lib/version.ts",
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
      "components/marketing/home-bento-spotlight.tsx",
      "components/pricing/buy-starter-pro-button.tsx",
      "components/pricing/use-checkout-availability.ts",
      "components/pricing/use-product-checkout.ts",
      "lib/i18n/navigation.tsx",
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
