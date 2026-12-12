import assert from "node:assert/strict";
import { createRequire } from "node:module";
import process from "node:process";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3183");
assert(
  origin.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) &&
    !origin.username &&
    !origin.password &&
    origin.pathname === "/" &&
    !origin.search &&
    !origin.hash,
  "The header regression only accepts a loopback origin.",
);

const requireUI = createRequire(
  new URL("../../../../packages/ui/package.json", import.meta.url),
);
const { chromium } = requireUI("playwright");

function allowLocalRequests(page) {
  return page.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin.origin
      ? route.continue()
      : route.abort(),
  );
}

async function disclosure(page, menu) {
  const panel = page.locator(`[data-menu-panel="${menu}"]`);
  const id = await panel.getAttribute("id");
  assert(id, `Missing ${menu} panel ID`);
  return {
    panel,
    trigger: page.locator(`button[aria-controls=${JSON.stringify(id)}]`),
  };
}

async function startSampling(page) {
  return page.evaluateHandle(() => {
    const header = globalThis.document.querySelector("header.site-frame");
    const wordmark = header.querySelector("[data-brand-wordmark]");
    const frames = [];
    let requestId;

    function sample() {
      const panel = header.querySelector("[data-menu-panel]:not([hidden])");
      const surface = panel?.firstElementChild.getBoundingClientRect();
      const { x, y, width, height } = wordmark.getBoundingClientRect();
      frames.push({
        menu: panel?.getAttribute("data-menu-panel"),
        surface: surface && [
          surface.x,
          surface.y,
          surface.width,
          surface.height,
        ],
        wordmark: [x, y, width, height],
      });
      requestId = globalThis.requestAnimationFrame(sample);
    }

    sample();
    return () => {
      globalThis.cancelAnimationFrame(requestId);
      return frames;
    };
  });
}

async function checkHeader(page, pathname, state) {
  const response = await page.goto(new URL(pathname, origin).href, {
    waitUntil: "load",
  });
  assert.equal(response?.status(), 200, `${state}: page response`);
  const rejectOptional = page.getByRole("button", {
    name: /^(Reject optional|Refuser les facultatifs)$/,
  });
  await rejectOptional.click();
  await rejectOptional.waitFor({ state: "hidden" });
  await page.evaluate(() => globalThis.document.fonts.ready);
  const products = await disclosure(page, "products");
  const resources = await disclosure(page, "resources");

  // Confirm the header has hydrated through a real keyboard interaction.
  await products.trigger.press("ArrowDown");
  await products.panel.waitFor({ state: "visible" });
  const links = products.panel.locator("a[href]");
  const hrefs = await links.evaluateAll((items) =>
    items.map((item) => item.getAttribute("href")),
  );
  assert.equal(hrefs.length, 17, state);
  assert.equal(new Set(hrefs).size, 17, state);
  const french = pathname.startsWith("/fr");
  assert(
    hrefs.includes(french ? "/fr/docs/templates" : "/docs/templates"),
    state,
  );
  assert(hrefs.includes(french ? "/fr/tarifs" : "/pricing"), state);
  const layout = await products.panel.evaluate((panel) => {
    const surface = panel.firstElementChild;
    const columns = [...panel.querySelectorAll("ul")].slice(0, 3);
    return {
      overflowX: surface.scrollWidth - surface.clientWidth,
      overflowY: surface.scrollHeight - surface.clientHeight,
      rows: columns.map((column) =>
        [...column.querySelectorAll("a")].map(
          (link) => link.getBoundingClientRect().top,
        ),
      ),
    };
  });
  assert.equal(layout.overflowX, 0, state);
  if (page.viewportSize().height >= 600)
    assert.equal(layout.overflowY, 0, state);
  assert.equal(layout.rows.length, 3, state);
  assert.equal(layout.rows[0].length, 4, state);
  for (const column of layout.rows)
    assert.deepEqual(column, layout.rows[0], state);

  for (let index = 0; index < hrefs.length; index++) {
    if (index) await page.keyboard.press("Tab");
    assert(
      await links
        .nth(index)
        .evaluate(
          (link) =>
            link === globalThis.document.activeElement &&
            link.matches(":focus-visible"),
        ),
      `${state}: missing keyboard focus on ${hrefs[index]}`,
    );
  }
  await page.keyboard.press("Shift+Tab");
  assert(
    await links
      .nth(-2)
      .evaluate((link) => link === globalThis.document.activeElement),
    state,
  );
  await page.keyboard.press("Escape");
  await products.panel.waitFor({ state: "hidden" });
  assert(
    await products.trigger.evaluate(
      (button) => button === globalThis.document.activeElement,
    ),
    state,
  );

  await products.trigger.hover();
  await products.panel.waitFor({ state: "visible" });
  await products.panel.evaluate((panel) =>
    Promise.allSettled(
      panel.getAnimations({ subtree: true }).map(({ finished }) => finished),
    ),
  );

  const stopSampling = await startSampling(page);
  for (const { trigger, panel } of [resources, products, resources]) {
    await trigger.hover();
    await panel.waitFor({ state: "visible" });
    // Sample the switch on a browser frame before reversing it again.
    await page.evaluate(
      () => new Promise((resolve) => globalThis.requestAnimationFrame(resolve)),
    );
  }
  const frames = await stopSampling.evaluate((stop) => stop());
  await stopSampling.dispose();

  assert.deepEqual(
    [...new Set(frames.map(({ menu }) => menu))],
    ["products", "resources"],
    `${state}: both menus should appear without a closed frame`,
  );
  const firstFrame = frames[0];
  for (const frame of frames) {
    assert(
      frame.surface.every(
        (value, index) => Math.abs(value - firstFrame.surface[index]) <= 0.1,
      ),
      `${state}: ${frame.menu} moved from ${firstFrame.surface} to ${frame.surface} (x, y, width, height)`,
    );
    assert.deepEqual(
      frame.wordmark,
      firstFrame.wordmark,
      `${state}: logo moved`,
    );
  }

  const firstResource = resources.panel.locator("a[href]").first();
  await firstResource.hover();
  // Remain in the panel beyond the pointer-leave grace period.
  await page.waitForTimeout(250);
  assert.equal(await resources.trigger.getAttribute("aria-expanded"), "true");

  await resources.trigger.press("ArrowDown");
  assert(
    await firstResource.evaluate(
      (link) => link === globalThis.document.activeElement,
    ),
    `${state}: ArrowDown should focus the first resource`,
  );
  await page.keyboard.press("Escape");
  await resources.panel.waitFor({ state: "hidden" });
  assert(
    await resources.trigger.evaluate(
      (trigger) => trigger === globalThis.document.activeElement,
    ),
    `${state}: Escape should return focus to the trigger`,
  );
}

// A 1024 × 360 window at 200% zoom leaves 512 × 180 CSS pixels.
async function checkShortSheet(browser) {
  const page = await browser.newPage({
    viewport: { width: 512, height: 180 },
    reducedMotion: "reduce",
  });
  try {
    await allowLocalRequests(page);
    await page.goto(new URL("/fr/templates/kitebase", origin).href);
    const reject = page.getByRole("button", {
      name: "Refuser les facultatifs",
    });
    await reject.click();
    await reject.waitFor({ state: "hidden" });
    const open = page.getByRole("button", {
      name: "Ouvrir le menu de navigation",
    });
    await open.press("Enter");
    const sheet = page.getByRole("dialog", { name: /PyColors/ });
    const products = sheet.getByRole("navigation", { name: "Produits" });
    const active = products.locator('a[aria-current="page"]');
    await active.waitFor({ state: "visible" });
    assert.equal(await active.getAttribute("href"), "/fr/templates/kitebase");
    assert.equal(await products.locator("a[href]").count(), 17);
    assert(
      await active.evaluate((link) => {
        const current = globalThis.getComputedStyle(link).backgroundColor;
        const sibling = link
          .closest("ul")
          .querySelector("a:not([aria-current])");
        return current !== globalThis.getComputedStyle(sibling).backgroundColor;
      }),
      "Sheet must highlight the current product",
    );
    const demo = products.getByRole("link", { name: "Démo Starter Pro" });
    await demo.scrollIntoViewIfNeeded();
    assert(
      await demo.evaluate((link) => {
        const { top, bottom } = link.getBoundingClientRect();
        return top >= 0 && bottom <= globalThis.innerHeight;
      }),
      "A complete target must fit in the scrollable area at high zoom",
    );
    await sheet.getByRole("button", { name: "Fermer", exact: true }).click();
    await sheet.waitFor({ state: "hidden" });
    console.log("PASS short mobile sheet");
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
try {
  await checkShortSheet(browser);
  for (const [pathname, viewport] of [
    ["/", { width: 1440, height: 900 }],
    ["/fr", { width: 1024, height: 900 }],
    ["/fr", { width: 1024, height: 360 }],
    ["/docs", { width: 1440, height: 900 }],
    ["/fr/docs", { width: 1280, height: 800 }],
    ["/", { width: 1920, height: 1080 }],
  ]) {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const state = `${pathname} at ${viewport.width}×${viewport.height} (${reducedMotion})`;
      const page = await browser.newPage({
        viewport,
        reducedMotion,
      });
      try {
        await allowLocalRequests(page);
        await checkHeader(page, pathname, state);
        console.log(`PASS ${state}`);
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
