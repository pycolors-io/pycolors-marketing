import { Buffer } from "node:buffer";
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { siteMarkTiles } from "../lib/brand-identity.ts";
import {
  explorerFavicon,
  explorerSymbol,
} from "../../../scripts/ui-explorer/brand.mjs";

// Use the renderer already installed by Next.js; no separate image dependency.
const require = createRequire(new URL("../package.json", import.meta.url));
const sharp = createRequire(require.resolve("next/package.json"))("sharp");
const publicFile = (name) => new URL(`../public/${name}`, import.meta.url);

function tiles(color) {
  return siteMarkTiles
    .map(
      ({ x, y, radius, accent }) =>
        `<rect x="${x}" y="${y}" width="20" height="20" rx="${radius}" fill="${accent ? "#8B5CF6" : color}"/>`,
    )
    .join("");
}

function siteIcon({ size, fraction, rounded }) {
  const edge = size * fraction;
  const offset = (size - edge) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><title>PyColors</title><rect width="${size}" height="${size}" rx="${rounded ? size * 0.22 : 0}" fill="#0B0B10"/><g transform="translate(${offset} ${offset}) scale(${edge / 48})">${tiles("#FFFFFF")}</g></svg>\n`;
}

const favicon = siteIcon({ size: 64, fraction: 0.6, rounded: true });
await writeFile(publicFile("favicon.svg"), favicon);
await writeFile(
  publicFile("pycolors-symbol.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 48 48"><title>PyColors</title>${tiles("currentColor")}</svg>\n`,
);

const explorerFile = (name) =>
  new URL(`../../../packages/ui/.storybook/public/${name}`, import.meta.url);
await writeFile(explorerFile("pycolors-mark.svg"), explorerFavicon);
await writeFile(explorerFile("pycolors-symbol.svg"), explorerSymbol);

for (const [name, size, fraction, rounded] of [
  ["favicon.png", 64, 0.6, true],
  ["apple-touch-icon.png", 180, 0.56, false],
  ["icons/192x192.png", 192, 0.56, true],
  ["icons/512x512.png", 512, 0.56, true],
  ["icons/maskable-512x512.png", 512, 0.48, false],
  ["logo.png", 512, 0.56, true],
]) {
  const source = siteIcon({ size, fraction, rounded });
  await sharp(Buffer.from(source))
    .png()
    .toFile(fileURLToPath(publicFile(name)));
}

// ICO directory with individually rasterized PNG entries for small tab sizes.
const sizes = [16, 32, 48];
const images = await Promise.all(
  sizes.map((size) =>
    sharp(Buffer.from(favicon)).resize(size, size).png().toBuffer(),
  ),
);
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
images.forEach((image, index) => {
  const entry = 6 + index * 16;
  directory[entry] = sizes[index];
  directory[entry + 1] = sizes[index];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(image.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile(
  publicFile("favicon.ico"),
  Buffer.concat([directory, ...images]),
);
console.log(
  "Generated marketing and Explorer icons from lib/brand-identity.ts",
);
