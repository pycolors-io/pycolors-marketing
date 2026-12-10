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
  await page.keyboard.press("Escape");
  await products.panel.waitFor({ state: "hidden" });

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

const browser = await chromium.launch();
try {
  for (const [pathname, viewport] of [
    ["/", { width: 1440, height: 900 }],
    ["/fr", { width: 1024, height: 900 }],
    ["/fr", { width: 1024, height: 360 }],
    ["/docs", { width: 1440, height: 900 }],
  ]) {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const state = `${pathname} at ${viewport.width}×${viewport.height} (${reducedMotion})`;
      const page = await browser.newPage({
        viewport,
        reducedMotion,
      });
      try {
        await page.route("**/*", (route) =>
          new URL(route.request().url()).origin === origin.origin
            ? route.continue()
            : route.abort(),
        );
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
