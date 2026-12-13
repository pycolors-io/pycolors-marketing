import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BlockSourceExplorer } from "@/components/marketing/blocks/block-source-explorer";
import { downloadBlockSource } from "@/lib/blocks/download";
import type { BlockSource } from "@/lib/blocks/source";
import {
  PRIVACY_CONSENT_EVENT,
  PRIVACY_CONSENT_KEY,
  storePrivacyConsent,
} from "@/lib/privacy-consent";

// Exercise the real validation, consent and queue with local approval only.
vi.mock("@/lib/analytics-contract", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/analytics-contract")>()),
  blockZipMeasurementApproved: true,
}));
vi.mock("@/lib/blocks/download", () => ({ downloadBlockSource: vi.fn() }));
vi.mock("fumadocs-ui/components/dynamic-codeblock", () => ({
  DynamicCodeBlock: () => null,
}));

const source: BlockSource = {
  directory: "src/components/blocks/data-table",
  files: [
    { path: "private.tsx", content: "synthetic source", language: "tsx" },
  ],
};
const entryId = "data/data-table";
const exposed = {
  event: "block_zip_exposed",
  entryId,
  catalogSurface: "blocks",
};
const requested = { ...exposed, event: "block_zip_requested" };
const queue: unknown[] = [];

type Observation = Pick<
  IntersectionObserverEntry,
  | "target"
  | "isIntersecting"
  | "intersectionRatio"
  | "intersectionRect"
  | "boundingClientRect"
>;
const observers = new Map<Element, (entries: Observation[]) => void>();

function intersect(
  target: Element,
  ratio = 1,
  width = 100,
  callback = observers.get(target),
) {
  callback?.([
    {
      target,
      isIntersecting: ratio > 0,
      intersectionRatio: ratio,
      intersectionRect: new DOMRect(0, 0, width * ratio, 40),
      boundingClientRect: new DOMRect(0, 0, width, 40),
    },
  ]);
}

function explorer(active = true) {
  return (
    <BlockSourceExplorer source={source} blockId={entryId} active={active} />
  );
}

function zip() {
  return screen.getByRole("button", { name: "Download complete block as ZIP" });
}

async function ready() {
  await waitFor(() => expect(zip()).toHaveAttribute("aria-busy", "false"));
}

beforeEach(() => {
  history.replaceState(null, "", "/fr/blocks?search=private#synthetic");
  vi.stubGlobal("dataLayer", queue);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private callback: (entries: Observation[]) => void) {}
      observe(target: Element) {
        observers.set(target, this.callback);
      }
      unobserve(target: Element) {
        observers.delete(target);
      }
      disconnect() {
        for (const [target, callback] of observers)
          if (callback === this.callback) observers.delete(target);
      }
    },
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.mocked(downloadBlockSource).mockReset();
  localStorage.clear();
  history.replaceState(null, "", "/");
  observers.clear();
  queue.length = 0;
});

it("counts the visible button once per mount, including Strict Mode and tab changes", () => {
  storePrivacyConsent("accepted");
  const view = render(explorer(false), { reactStrictMode: true });
  const button = zip();
  intersect(button);
  fireEvent.click(button);
  view.rerender(explorer());
  intersect(button, 0);
  intersect(button, 0.49);
  intersect(button, 1, 0);
  expect(queue).toStrictEqual([]);
  intersect(button, 0.5);
  view.rerender(explorer());
  intersect(button);
  view.rerender(explorer(false));
  view.rerender(explorer());
  intersect(button);
  expect(queue).toStrictEqual([exposed]);
  const secondId = "data/stats-overview";
  view.rerender(
    <BlockSourceExplorer
      source={{ ...source, directory: "src/components/blocks/stats-overview" }}
      blockId={secondId}
      active
    />,
  );
  intersect(zip());
  view.rerender(explorer());
  intersect(zip());
  expect(queue).toStrictEqual([exposed, { ...exposed, entryId: secondId }]);
  view.unmount();
  expect(observers.size).toBe(0);
  render(explorer());
  intersect(zip());
  expect(queue).toStrictEqual([
    exposed,
    { ...exposed, entryId: secondId },
    exposed,
  ]);
  expect(downloadBlockSource).not.toHaveBeenCalled();
});

it.each(["local", "other tab", "storage cleared"])(
  "discards queued observations across consent changes (%s)",
  (change) => {
    storePrivacyConsent("accepted");
    const view = render(explorer());
    const button = zip();
    const pending = observers.get(button);
    expect(pending).toBeDefined();
    storePrivacyConsent("denied");
    window.dispatchEvent(
      change === "local"
        ? new Event(PRIVACY_CONSENT_EVENT)
        : new StorageEvent("storage", {
            key: change === "other tab" ? PRIVACY_CONSENT_KEY : null,
          }),
    );
    storePrivacyConsent("accepted");
    window.dispatchEvent(new Event(PRIVACY_CONSENT_EVENT));
    expect(observers.size).toBe(0);
    intersect(button, 1, 100, pending);
    expect(queue).toStrictEqual([]);
    view.rerender(explorer(false));
    view.rerender(explorer());
    intersect(zip());
    expect(queue).toStrictEqual([exposed]);
  },
);

it("keeps the download available when observation fails", async () => {
  storePrivacyConsent("accepted");
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {
        throw new Error("unavailable");
      }
      disconnect() {
        throw new Error("unavailable");
      }
    },
  );
  const view = render(explorer());
  fireEvent.click(zip());
  await ready();
  expect(downloadBlockSource).toHaveBeenCalledExactlyOnceWith(source);
  expect(queue).toStrictEqual([requested]);
  view.unmount();
});

it("requires a visible document, open panel and available button", () => {
  storePrivacyConsent("accepted");
  render(<details open>{explorer()}</details>);
  const button = zip();
  const panel = button.closest("details")!;
  panel.open = false;
  intersect(button);
  panel.open = true;
  panel.hidden = true;
  intersect(button);
  panel.hidden = false;
  button.setAttribute("aria-disabled", "true");
  intersect(button);
  fireEvent.click(button);
  button.removeAttribute("aria-disabled");
  const visibility = vi.spyOn(document, "visibilityState", "get");
  visibility.mockReturnValue("hidden");
  intersect(button);
  expect(queue).toStrictEqual([]);
  visibility.mockReturnValue("visible");
  intersect(button);
  expect(queue).toStrictEqual([exposed]);
});

it("counts a locked request before launch, keeps failures local and allows a keyboard retry", async () => {
  storePrivacyConsent("accepted");
  vi.mocked(downloadBlockSource).mockImplementationOnce(() => {
    throw new Error("synthetic archive failure");
  });
  vi.stubGlobal("navigator", {
    clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
  render(explorer());
  fireEvent.click(screen.getByRole("button", { name: "Copy file" }));
  await screen.findByRole("button", { name: "File copied" });
  const button = zip();
  fireEvent.click(button, { detail: 1 });
  fireEvent.click(button, { detail: 2 });
  intersect(button);
  expect(queue).toStrictEqual([requested]);
  await ready();
  expect(screen.getByRole("status")).toHaveTextContent(
    "Download could not start",
  );
  expect(downloadBlockSource).toHaveBeenCalledExactlyOnceWith(source);
  fireEvent.click(button, { detail: 0 });
  await ready();
  expect(screen.getByRole("status")).toHaveTextContent(
    "ZIP download requested",
  );
  expect(downloadBlockSource).toHaveBeenCalledTimes(2);
  expect(queue).toStrictEqual([requested, requested]);
});

it.each([null, "denied"] as const)(
  "never replays a ZIP interaction before consent (%s)",
  async (choice) => {
    if (choice) storePrivacyConsent(choice);
    const view = render(explorer(), { reactStrictMode: true });
    intersect(zip());
    fireEvent.click(zip());
    storePrivacyConsent("accepted");
    await ready();
    view.rerender(explorer());
    intersect(zip());
    expect(queue).toStrictEqual([]);
    fireEvent.click(zip());
    await ready();
    storePrivacyConsent("denied");
    fireEvent.click(zip());
    await ready();
    expect(downloadBlockSource).toHaveBeenCalledTimes(3);
    expect(queue).toStrictEqual([requested]);
  },
);

it.each([
  ["/blocks/data", "block-detail"],
  ["/pages/saas-dashboard", "page-saas-dashboard"],
] as const)(
  "projects only the public ZIP identity on %s",
  async (path, catalogSurface) => {
    storePrivacyConsent("accepted");
    history.replaceState(null, "", path + "?token=private#palette");
    render(explorer());
    intersect(zip());
    fireEvent.click(zip());
    await ready();
    expect(queue).toStrictEqual([
      { ...exposed, catalogSurface },
      { ...requested, catalogSurface },
    ]);
  },
);

it.each(["demo", "wrong surface", "blocked storage"] as const)(
  "keeps ZIP functional and silent for %s",
  async (context) => {
    storePrivacyConsent("accepted");
    if (context === "blocked storage")
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("blocked");
      });
    else
      history.replaceState(
        null,
        "",
        "/fr/tools/theme-builder/demo#theme=private",
      );
    render(
      context === "demo" ? (
        <BlockSourceExplorer source={source} active />
      ) : (
        explorer()
      ),
    );
    intersect(zip());
    fireEvent.click(zip());
    await ready();
    expect(downloadBlockSource).toHaveBeenCalledExactlyOnceWith(source);
    expect(queue).toStrictEqual([]);
  },
);

it("does not turn a queue failure into a download failure", async () => {
  storePrivacyConsent("accepted");
  const push = vi.spyOn(queue, "push").mockImplementation(() => {
    throw new Error("offline");
  });
  render(explorer());
  intersect(zip());
  fireEvent.click(zip());
  await ready();
  expect(push.mock.calls).toStrictEqual([[exposed], [requested]]);
  expect(downloadBlockSource).toHaveBeenCalledExactlyOnceWith(source);
  expect(screen.getByRole("status")).toHaveTextContent(
    "ZIP download requested",
  );
});
