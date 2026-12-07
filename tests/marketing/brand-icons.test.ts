// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MARKETING_BRAND } from "@/lib/brand-identity";

const asset = (name: string) =>
  readFileSync(new URL(`../../public/${name}`, import.meta.url));

function pngSize(buffer: Buffer) {
  expect(buffer.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  );
  return `${buffer.readUInt32BE(16)}x${buffer.readUInt32BE(20)}`;
}

describe("marketing brand assets", () => {
  it("uses the four-tile site mark in both independent vector assets", () => {
    for (const name of ["favicon.svg", "pycolors-symbol.svg"]) {
      const svg = asset(name).toString("utf8");
      expect(svg).toContain('rx="10"');
      expect(svg.match(/<rect /gu)?.length).toBeGreaterThanOrEqual(4);
      expect(svg).not.toContain(MARKETING_BRAND.symbol.path);
      expect(svg).not.toContain(MARKETING_BRAND.mark.path);
      expect(svg).not.toMatch(/<image|<animate|<foreignObject/u);
    }
  });

  it("shares the site favicon and four-tile artwork with the public Explorer", () => {
    const symbolRects = asset("pycolors-symbol.svg")
      .toString("utf8")
      .match(/<rect [^>]+\/>/gu);
    for (const name of ["pycolors-mark.svg", "pycolors-symbol.svg"]) {
      const svg = readFileSync(
        new URL(
          `../../../../packages/ui/.storybook/public/${name}`,
          import.meta.url,
        ),
        "utf8",
      );
      if (name === "pycolors-mark.svg") {
        expect(svg).toBe(asset("favicon.svg").toString("utf8"));
      } else {
        expect(svg.match(/<rect [^>]+\/>/gu)).toEqual(symbolRects);
      }
      expect(svg).not.toContain(MARKETING_BRAND.symbol.path);
      expect(svg).not.toContain(MARKETING_BRAND.mark.path);
      expect(svg).not.toMatch(/<image|<animate|<foreignObject/u);
    }
  });

  it("ships raster sizes matching favicon and installed-app metadata", () => {
    for (const [name, size] of [
      ["favicon.png", "64x64"],
      ["apple-touch-icon.png", "180x180"],
      ["logo.png", "512x512"],
    ]) {
      expect(pngSize(asset(name!))).toBe(size);
    }
    const manifest = JSON.parse(
      asset("manifest.webmanifest").toString("utf8"),
    ) as {
      icons: { src: string; sizes: string }[];
    };
    for (const icon of manifest.icons) {
      const url = new URL(icon.src, "https://pycolors.io");
      expect(url.searchParams.get("v")).toBe("17");
      expect(pngSize(asset(url.pathname.slice(1)))).toBe(icon.sizes);
    }
  });

  it("provides complete individually sized ICO entries for small browser tabs", () => {
    const ico = asset("favicon.ico");
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
    for (const [index, size] of [16, 32, 48].entries()) {
      const entry = 6 + index * 16;
      expect(ico[entry]).toBe(size);
      expect(ico[entry + 1]).toBe(size);
      const length = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      expect(offset + length).toBeLessThanOrEqual(ico.length);
      expect(pngSize(ico.subarray(offset, offset + length))).toBe(
        `${size}x${size}`,
      );
    }
  });
});
