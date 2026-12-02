// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import {
  SITE_PALETTE_STORAGE_KEY,
  LEGACY_UI_PRO_PALETTE_STORAGE_KEY,
  resolveSitePalette,
} from "@/lib/site-palette";

const script = readFileSync(
  resolve(import.meta.dirname, "../../public/site-appearance.js"),
  "utf8",
);
function bootstrap(
  saved: string | null,
  systemDark: boolean,
  storageBlocked = false,
  pathname = "/",
  site: string | null = "monochrome",
  scoped: string | null = null,
) {
  const classes = new Set(["light", "font-geist"]);
  const root = {
    dataset: { sitePalette: "pycolors" },
    style: { colorScheme: "" },
    classList: {
      remove: (...values: string[]) =>
        values.forEach((value) => classes.delete(value)),
      add: (value: string) => classes.add(value),
    },
  };
  runInNewContext(script, {
    document: { documentElement: root },
    location: { pathname },
    matchMedia: () => ({ matches: systemDark }),
    localStorage: {
      getItem: (key: string) => {
        if (storageBlocked) throw new Error("Storage blocked");
        if (key === SITE_PALETTE_STORAGE_KEY) return site;
        if (key === LEGACY_UI_PRO_PALETTE_STORAGE_KEY) return scoped;
        return saved;
      },
    },
  });
  return { root, classes };
}

describe("appearance before hydration", () => {
  it.each([
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["system", true, "dark"],
    [null, false, "light"],
  ] as const)(
    "resolves %s with system dark=%s",
    (saved, systemDark, expected) => {
      const { root, classes } = bootstrap(saved, systemDark);
      expect(root.style.colorScheme).toBe(expected);
      expect(classes.has(expected)).toBe(true);
      expect(classes.has(expected === "dark" ? "light" : "dark")).toBe(false);
      expect(classes.has("font-geist")).toBe(true);
      expect(root.dataset.sitePalette).toBe("monochrome");
    },
  );
  it.each([
    ["/", null, null, "graphite"],
    ["/fr/docs", null, null, "graphite"],
    ["/fr/ui-pro/projects", null, null, "graphite"],
    ["/templates", "graphite", "pycolors", "graphite"],
    ["/en/ui-pro/components/projects-list", "pycolors", null, "pycolors"],
    ["/ui-pro/", "monochrome", "slate", "monochrome"],
    ["/ui-pro", "invalid", "invalid", "graphite"],
    ["/fr/ui-pro", "monochrome", "pycolors", "monochrome"],
    ["/ui/patterns", null, "monochrome", "monochrome"],
    ["/", null, "slate", "graphite"],
    ["/ui/examples", "invalid", "pycolors", "pycolors"],
    ["/fr/ui/examples", "slate", "monochrome", "graphite"],
  ] as const)(
    "resolves the palette on %s with global=%s and scoped=%s before paint",
    (pathname, site, scoped, expected) => {
      const { root } = bootstrap(null, true, false, pathname, site, scoped);
      expect(root.dataset.sitePalette).toBe(expected);
      expect(resolveSitePalette(site, scoped)).toBe(expected);
    },
  );

  it.each([
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["system", true, "dark"],
    ["system", false, "light"],
    [null, true, "dark"],
    [null, false, "light"],
  ] as const)(
    "paints Graphite using %s on a dark OS=%s",
    (saved, systemDark, expected) => {
      const { root, classes } = bootstrap(
        saved,
        systemDark,
        false,
        "/fr/templates",
        "graphite",
      );
      expect(classes.has(expected)).toBe(true);
      expect(classes.has(expected === "dark" ? "light" : "dark")).toBe(false);
      expect(root.style.colorScheme).toBe(expected);
    },
  );
  it.each([
    [false, "light"],
    [true, "dark"],
  ] as const)(
    "follows the OS (dark=%s) in Graphite when storage is blocked",
    (systemDark, expected) => {
      const { root } = bootstrap(null, systemDark, true, "/fr/ui-pro");
      expect(root.style.colorScheme).toBe(expected);
      expect(root.dataset.sitePalette).toBe("graphite");
    },
  );
});
