// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const script = readFileSync(
  resolve(import.meta.dirname, "../../public/site-appearance.js"),
  "utf8",
);

function bootstrap(
  saved: string | null,
  systemDark: boolean,
  { storageBlocked = false, legacyPalette = "monochrome" } = {},
) {
  const values = new Map([
    ["pycolors:site-palette:v1", legacyPalette],
    ["pycolors:ui-pro-palette:v1", "slate"],
  ]);
  if (saved !== null) values.set("theme", saved);
  const getItem = vi.fn((key: string) => {
    if (storageBlocked) throw new Error("Storage blocked");
    return values.get(key) ?? null;
  });
  const classes = new Set(["light", "font-geist"]);
  const root = {
    dataset: { sitePalette: "graphite" },
    style: { colorScheme: "" },
    classList: {
      remove: (...values: string[]) =>
        values.forEach((value) => classes.delete(value)),
      add: (value: string) => classes.add(value),
    },
  };
  runInNewContext(script, {
    document: { documentElement: root },
    matchMedia: () => ({ matches: systemDark }),
    localStorage: { getItem },
  });
  return { root, classes, getItem };
}

describe("appearance before hydration", () => {
  it.each([
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["system", true, "dark"],
    ["system", false, "light"],
    [null, true, "dark"],
    [null, false, "light"],
  ] as const)(
    "resolves %s with system dark=%s",
    (saved, systemDark, expected) => {
      const { root, classes } = bootstrap(saved, systemDark);
      expect(root.style.colorScheme).toBe(expected);
      expect(classes).toEqual(new Set(["font-geist", expected]));
      expect(root.dataset.sitePalette).toBe("graphite");
    },
  );

  it.each(["monochrome", "pycolors", "slate"])(
    "ignores the former %s site palette and scoped UI Pro preference",
    (legacyPalette) => {
      const { root, getItem } = bootstrap("light", true, { legacyPalette });
      expect(getItem.mock.calls).toEqual([["theme"]]);
      expect(root.dataset.sitePalette).toBe("graphite");
      expect(root.style.colorScheme).toBe("light");
    },
  );

  it.each([
    [false, "light"],
    [true, "dark"],
  ] as const)(
    "uses the OS preference (dark=%s) when storage is blocked",
    (systemDark, expected) => {
      const { root, classes } = bootstrap("light", systemDark, {
        storageBlocked: true,
      });
      expect(root.style.colorScheme).toBe(expected);
      expect(classes).toEqual(new Set(["font-geist", expected]));
      expect(root.dataset.sitePalette).toBe("graphite");
    },
  );
});
