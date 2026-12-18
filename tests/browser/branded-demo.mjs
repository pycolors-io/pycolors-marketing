import assert from "node:assert/strict";
import { createRequire } from "node:module";
import process from "node:process";

const requireUI = createRequire(
  new URL("../../../../packages/ui/package.json", import.meta.url),
);
const { chromium } = requireUI("playwright");

function localOrigin(input) {
  const url = new URL(input);
  assert.equal(url.protocol, "http:");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
  assert.equal(url.href, url.origin + "/");
  return url.origin;
}

// Run with the local Marketing and Projects origins, in that order.
const site = localOrigin(process.argv[2] ?? "http://127.0.0.1:3956");
const projects = localOrigin(process.argv[3] ?? "http://127.0.0.1:4215");
assert.notEqual(site, projects);
const browser = await chromium.launch();
const errors = [];

async function open(url) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: "light",
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: site,
  });
  await context.route("**/*", (route) => {
    const request = new URL(route.request().url());
    if (![site, projects].includes(request.origin)) return route.abort();
    if (request.pathname.startsWith("/_vercel/"))
      return route.fulfill({ status: 200, body: "" });
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(url);
  return page;
}

function appearance(element) {
  return element.evaluate(async (node) => {
    const style = globalThis.getComputedStyle(node);
    await globalThis.document.fonts.ready;
    return {
      primary: style.getPropertyValue("--primary").trim(),
      background: style.getPropertyValue("--background").trim(),
      font: style.fontFamily.split(",")[0].replaceAll('"', ""),
      dark: Boolean(node.closest('.dark, [data-theme-builder-preview="dark"]')),
    };
  });
}

async function verifyPreview(element, expected) {
  assert.deepEqual(await appearance(element), expected);
  assert.ok(
    await element.evaluate(() =>
      [...globalThis.document.fonts].some(
        (face) => face.family.includes("Mona Sans") && face.status === "loaded",
      ),
    ),
  );
}

const button = (page, name) => page.getByRole("button", { name, exact: true });
const tab = (page, name) => page.getByRole("tab", { name, exact: true });
const editorPreview = '[data-theme-builder-preview="dark"]';

try {
  const page = await open(site + "/tools/theme-builder");
  await button(page, "Reject optional").click();
  const globalStyle = await appearance(page.locator("html"));
  await page.locator("#theme-builder-brandColor").fill("#2563eb");
  await page.locator("#theme-builder-name").fill("Confidential Client");
  await page.getByRole("button", { name: /Font family Geist/ }).click();
  await page.getByRole("menuitemradio", { name: "Mona Sans" }).click();
  await page.locator("#theme-builder-mode-light").press("ArrowRight");
  const expected = await appearance(page.locator(editorPreview));
  assert.equal(expected.dark, true);
  assert.equal(expected.font, "Mona Sans");
  assert.match(expected.primary, /^#[0-9a-f]{6}$/);
  assert.match(expected.background, /^#[0-9a-f]{6}$/);

  await button(page, "Preview demo").click();
  await verifyPreview(page.getByRole("table"), expected);
  assert.deepEqual(await appearance(page.locator("html")), globalStyle);
  await tab(page, "Data Table").press("ArrowRight");
  const frame = page.frameLocator("iframe");
  await frame.locator('html.dark[data-palette][style*="Mona Sans"]').waitFor();
  await verifyPreview(frame.getByRole("list", { name: "Projects" }), expected);
  await tab(frame, "Kanban").click();
  await verifyPreview(
    frame.getByRole("region", { name: "Active", exact: true }),
    expected,
  );

  await tab(page, "Marketing").click();
  await verifyPreview(button(page, "Explore Projects"), expected);
  await button(page, "Copy demo link").click();
  await page.getByText("Demo link copied.").waitFor();
  const link = await page.evaluate(() =>
    globalThis.navigator.clipboard.readText(),
  );
  assert.equal(link, page.url());
  assert.equal(new URL(link).origin, site);
  assert.match(
    link,
    /#demo=1&brand=2563eb&.*font=mona-sans&mode=dark&view=marketing$/,
  );
  assert.doesNotMatch(decodeURIComponent(link), /confidential/i);
  await page.context().close();

  const fresh = await open(link);
  await verifyPreview(button(fresh, "Explore Projects"), expected);
  assert.deepEqual(await appearance(fresh.locator("html")), globalStyle);
  await fresh.getByRole("link", { name: "Theme Builder", exact: true }).click();
  await verifyPreview(fresh.locator(editorPreview), expected);
  assert.equal(
    await fresh.locator("#theme-builder-brandColor").inputValue(),
    "#2563eb",
  );
  assert.doesNotMatch(decodeURIComponent(fresh.url()), /confidential/i);
  await fresh.goto(link);
  await button(fresh, "Reset").click();
  await fresh.waitForURL(
    /#demo=1&palette=monochrome&font=geist&mode=light&view=table$/,
  );
  const reset = await appearance(fresh.getByRole("table"));
  assert.equal(reset.dark, false);
  assert.match(reset.font, /geist/i);
  assert.notEqual(reset.primary, expected.primary);
  assert.deepEqual(await appearance(fresh.locator("html")), globalStyle);
  assert.deepEqual(errors, []);
  console.log("PASS branded demo in two independent Chromium contexts");
} finally {
  await browser.close();
}
