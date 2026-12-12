import assert from "node:assert/strict";
import test from "node:test";
import {
  demoPaletteThemeBuilderHref,
  demoPaletteTokens,
} from "@/lib/demo-palette";
import {
  brandedDemoHref,
  defaultBrandedDemo,
  readBrandedDemoLink,
  type BrandedDemo,
} from "./branded-demo-link";
import {
  selectThemeBuilderMode,
  selectThemeBuilderPreset,
  updateThemeBuilderField,
} from "./theme-builder-state";
import { createThemeConfigurationFile } from "./theme-configuration";
import { THEME_BUILDER_PRESETS } from "./theme-presets";
import { createThemeShareLink, readThemeShareLink } from "./theme-share-link";
import { THEME_FONTS } from "./theme-typography";

function roundTrip(demo: BrandedDemo) {
  const href = brandedDemoHref(demo);
  assert.ok(href);
  const { hash, search } = new URL(href, "https://pycolors.invalid");
  assert.equal(search, "");
  const restored = readBrandedDemoLink(hash, search);
  assert.ok(restored);
  assert.equal(brandedDemoHref(restored), href);
  assert.equal(restored.view, demo.view);
  assert.equal(restored.font, demo.font);
  assert.equal(restored.state.previewMode, demo.state.previewMode);
  assert.equal(restored.state.presetId, demo.state.presetId);
  assert.deepEqual(
    demoPaletteTokens(restored.state),
    demoPaletteTokens(demo.state),
  );
  return href;
}

test("the bare demo uses the deterministic Monochrome table", () => {
  const demo = readBrandedDemoLink("", "");
  assert.ok(demo);
  assert.equal(
    roundTrip(demo),
    "/tools/theme-builder/demo#demo=1&palette=monochrome&font=geist&mode=light&view=table",
  );
});

test("every reviewed preset and font survives sharing, including edited and cleared backgrounds", () => {
  const demo = defaultBrandedDemo();
  for (const [index, preset] of THEME_BUILDER_PRESETS.entries()) {
    const state = selectThemeBuilderPreset(demo.state, preset.value);
    const font = THEME_FONTS[index % THEME_FONTS.length]!;
    const href = roundTrip({ state, font, view: "projects" });
    assert.ok(href.includes(`&palette=${preset.value}&font=${font.id}`));
  }
  for (const background of ["#f5f0ff", ""]) {
    const state = updateThemeBuilderField(
      demo.state,
      "lightBackgroundColor",
      background,
    );
    const href = roundTrip({ ...demo, state });
    assert.ok(href.includes(`&background=${background.slice(1) || "auto"}&`));
  }
});

test("custom colors are normalized and optional inputs can be omitted", () => {
  const demo = defaultBrandedDemo();
  let state = selectThemeBuilderMode(demo.state, "dark");
  state = updateThemeBuilderField(state, "brandColor", "#2563EB");
  state = updateThemeBuilderField(state, "neutralColor", "#71717A");
  state = updateThemeBuilderField(state, "lightBackgroundColor", "#F5F0FF");
  assert.equal(
    roundTrip({ ...demo, state, view: "marketing" }),
    "/tools/theme-builder/demo#demo=1&brand=2563eb&neutral=71717a&background=f5f0ff&font=geist&mode=dark&view=marketing",
  );
  state = updateThemeBuilderField(state, "lightBackgroundColor", "");
  state = updateThemeBuilderField(state, "neutralColor", "");
  assert.match(roundTrip({ ...demo, state }), /&brand=2563eb&font=/);
  state = updateThemeBuilderField(state, "brandColor", "#1");
  assert.equal(brandedDemoHref({ ...demo, state }), null);
});

test("editor links open without retaining or forwarding a private name", () => {
  const demo = defaultBrandedDemo();
  const font = THEME_FONTS[1]!;
  for (const source of [
    demo.state,
    updateThemeBuilderField(demo.state, "brandColor", "#ef4444"),
  ]) {
    const state = updateThemeBuilderField(
      source,
      "name",
      "Confidential Client",
    );
    const file = createThemeConfigurationFile(state, font);
    const link = createThemeShareLink("https://pycolors.invalid", file.content);
    assert.ok(link);
    const restored = readBrandedDemoLink(new URL(link).hash, "");
    assert.ok(restored);
    assert.doesNotMatch(JSON.stringify(restored), /confidential/i);
    assert.equal(
      roundTrip({ state, font, view: "table" }),
      brandedDemoHref(restored),
    );
    const back = demoPaletteThemeBuilderHref(state, "dark", font);
    assert.ok(back);
    assert.doesNotMatch(decodeURIComponent(back), /confidential/i);
    const editor = readThemeShareLink(
      new URL(back, "https://pycolors.invalid").hash,
    );
    assert.ok(editor?.ok);
    assert.equal(editor.value.font, font);
    assert.equal(editor.value.state.previewMode, "dark");
    assert.deepEqual(
      demoPaletteTokens(editor.value.state),
      demoPaletteTokens(state),
    );
  }
});

test("legacy palette, brand and v1 editor links still open", () => {
  assert.equal(
    readBrandedDemoLink("", "?palette=pycolors")?.state.presetId,
    "pycolors",
  );
  assert.equal(
    readBrandedDemoLink("", "?brand=%232563EB")?.state.draft.brandColor,
    "#2563eb",
  );
  const configuration = JSON.stringify({
    format: "pycolors-theme-builder",
    version: 1,
    theme: defaultBrandedDemo().state.draft,
    fontId: "system-mono",
    previewMode: "dark",
  });
  const demo = readBrandedDemoLink(
    `#theme=${encodeURIComponent(configuration)}`,
    "",
  );
  assert.equal(demo?.font.id, "mono");
  assert.equal(demo?.state.previewMode, "dark");
  assert.equal(demo?.state.presetId, null);
});

test("ambiguous, unknown, malformed or oversized inputs cannot style a preview", () => {
  const valid = "#demo=1&brand=2563eb&font=geist&mode=dark&view=table";
  for (const hash of [
    "#demo=1",
    "#theme=%zz",
    "#theme=" + "a".repeat(8192),
    valid.replace("demo=1", "demo=2"),
    valid.replace("brand=2563eb", "palette=unknown"),
    valid.replace("brand=2563eb", "palette=pycolors&brand=2563eb"),
    valid.replace("2563eb", "%zz"),
    valid.replace("2563eb", "123"),
    valid.replace("2563eb", "2563eb&neutral=00000x"),
    valid.replace("2563eb", "2563eb&background=url(example)"),
    valid.replace("geist", "other"),
    valid.replace("dark", "auto"),
    valid.replace("table", "unknown"),
    valid.replace("&font=geist", ""),
    valid + "&view=projects",
    valid + "&name=private",
    valid + "a".repeat(256),
  ])
    assert.equal(readBrandedDemoLink(hash, ""), null, hash.slice(0, 100));
  assert.equal(readBrandedDemoLink(valid, "?palette=pycolors"), null);
  for (const search of [
    "?palette=unknown",
    "?brand=%zz",
    "?brand=red",
    "?palette=pycolors&brand=%232563eb",
    "?palette=pycolors&palette=pycolors",
    "?unknown=value",
    "?brand=" + "a".repeat(256),
  ]) {
    assert.equal(readBrandedDemoLink("", search), null, search);
  }
});
