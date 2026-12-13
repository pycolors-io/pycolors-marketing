import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { track } from "@vercel/analytics";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { PythonDemoLink } from "@/components/marketing/python-demo-link";
import {
  createThemeBuilderState,
  updateThemeBuilderField,
} from "@/components/theme-builder/theme-builder-state";
import { downloadThemeFile } from "@/components/theme-builder/theme-file";
import { ThemeOutput } from "@/components/theme-builder/theme-output";
import type { AnalyticsEvent } from "@/lib/analytics";
import type { SiteLocale } from "@/lib/i18n/routing";
import {
  PRIVACY_CONSENT_KEY,
  storePrivacyConsent,
} from "@/lib/privacy-consent";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");
vi.unmock("@/lib/i18n/navigation");
vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));
vi.mock("fumadocs-ui/provider/base", () => ({
  useTheme: () => ({ resolvedTheme: "light" }),
}));
vi.mock("@/components/theme-builder/theme-file", () => ({
  downloadThemeFile: vi.fn(),
}));

const browser = window as Window & { dataLayer?: unknown[] };
const guide = "/docs/ui/theming#generate-a-plotly-report";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  localStorage.clear();
  history.replaceState(null, "", "/");
  delete browser.dataLayer;
});

function showJourney(locale: SiteLocale = "en") {
  vi.stubEnv("NEXT_PUBLIC_STARTER_PRO_DEMO_URL", "https://demo.example/demo");
  history.replaceState(null, "", "/tools/theme-builder?token=private#palette");
  const { generatedTheme } = updateThemeBuilderField(
    createThemeBuilderState(),
    "brandColor",
    "#0ea5e9",
  );
  return render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "fr" ? fr : en}
      timeZone="UTC"
    >
      <div onClick={(event) => event.preventDefault()}>
        <CatalogMeasurement entries={[]} />
        <DocsCommercialLinks page="/docs/ui/theming" locale={locale} />
        <ThemeOutput theme={generatedTheme} />
        <PythonDemoLink />
        <a href="https://other.example/?token=private">Unrelated</a>
      </div>
    </NextIntlClientProvider>,
  );
}

function selectTab(name: string) {
  fireEvent.mouseDown(screen.getByRole("tab", { name }), { button: 0 });
}

it.each(["en", "fr"] as const)(
  "links both Python views to the %s report guide and its single demo",
  async (locale) => {
    const french = locale === "fr";
    const source = readFileSync(
      french ? "content/docs/ui/theming.fr.mdx" : "content/docs/ui/theming.mdx",
      "utf8",
    );
    expect(source).toMatch(
      /^### (?:Generate a Plotly report|.+ \[#generate-a-plotly-report\])$/m,
    );
    expect(source.match(/<PythonDemoLink\s*\/>/g)).toHaveLength(1);
    const { container } = showJourney(locale);
    const name = french
      ? /graphique Python avec Plotly/
      : /Python chart with Plotly/;
    expect(screen.queryByRole("link", { name })).toBeNull();
    for (const tab of [
      "Python",
      french ? "Exemple Plotly" : "Plotly example",
    ]) {
      selectTab(tab);
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", french ? `/fr${guide}` : guide);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveAccessibleName(french ? /nouvel onglet/ : /new tab/);
    }
    const demo = screen.getByRole("link", {
      name: french ? /démo de Starter Pro/ : /Starter Pro demo/,
    });
    expect(demo).toHaveAttribute(
      "href",
      "https://demo.example/demo?destination=%2Fdashboard",
    );
    expect(demo).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
    expect(await axe(container)).toHaveNoViolations();
  },
);

it("records only explicit requests once per click and rechecks consent on every action", () => {
  showJourney();
  selectTab("Python");
  selectTab("Plotly example");
  const actions = [
    screen.getByRole("button", { name: "Download theme.py" }),
    screen.getByRole("button", { name: "Download plotly_example.py" }),
    screen.getByRole("link", { name: /Python chart with Plotly/ }),
    screen.getByRole("link", { name: /Starter Pro demo/ }),
  ];
  const requests = [
    { event: "python_engagement", status: "theme_download_requested" },
    { event: "python_engagement", status: "plotly_download_requested" },
    { event: "python_engagement", status: "guide_requested" },
    { event: "python_engagement", status: "demo_requested" },
  ] satisfies Extract<AnalyticsEvent, { event: "python_engagement" }>[];
  const expected: typeof requests = [];
  for (const consent of [
    null,
    "denied",
    "accepted",
    "accepted",
    "denied",
  ] as const) {
    if (consent) storePrivacyConsent(consent);
    for (const action of actions) fireEvent.click(action);
    fireEvent.click(screen.getByText("Unrelated"));
    if (consent === "accepted") expected.push(...requests);
    expect(browser.dataLayer ?? []).toStrictEqual(expected);
  }
  expect(downloadThemeFile).toHaveBeenCalledTimes(10);
  expect(track).not.toHaveBeenCalled();
});

it.each([
  ["theme.py", "theme_download_requested"],
  ["plotly_example.py", "plotly_download_requested"],
])(
  "counts a successful retry after a failed %s download and ignores CSS",
  (file, status) => {
    storePrivacyConsent("accepted");
    showJourney();
    fireEvent.click(screen.getByRole("button", { name: "Download CSS" }));
    selectTab("Python");
    if (file === "plotly_example.py") selectTab("Plotly example");
    const button = screen.getByRole("button", { name: `Download ${file}` });
    vi.mocked(downloadThemeFile).mockImplementationOnce(() => {
      throw new Error("Blocked");
    });
    fireEvent.click(button);
    expect(screen.getByText(/Download could not start/)).toHaveRole("status");
    expect(browser.dataLayer).toBeUndefined();
    fireEvent.click(button);
    expect(browser.dataLayer).toStrictEqual([
      { event: "python_engagement", status },
    ]);
  },
);

it("keeps a successful download when the analytics queue throws", () => {
  storePrivacyConsent("accepted");
  showJourney();
  browser.dataLayer = [];
  const push = vi.spyOn(browser.dataLayer, "push").mockImplementation(() => {
    throw new Error("Analytics unavailable");
  });
  selectTab("Python");
  fireEvent.click(screen.getByRole("button", { name: "Download theme.py" }));
  expect(downloadThemeFile).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledExactlyOnceWith({
    event: "python_engagement",
    status: "theme_download_requested",
  });
  expect(screen.getByText("Download requested.")).toHaveRole("status");
});

it("keeps downloads and links usable without access to stored consent", () => {
  storePrivacyConsent("accepted");
  showJourney();
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("Storage unavailable");
  });
  selectTab("Python");
  fireEvent.click(screen.getByRole("button", { name: "Download theme.py" }));
  expect(screen.getByText("Download requested.")).toHaveRole("status");
  fireEvent.click(
    screen.getByRole("link", { name: /Python chart with Plotly/ }),
  );
  fireEvent.click(screen.getByRole("link", { name: /Starter Pro demo/ }));
  expect(browser.dataLayer).toBeUndefined();
  expect(track).not.toHaveBeenCalled();
});

it("discards a stale acceptance if storage is full when consent is withdrawn", () => {
  storePrivacyConsent("accepted");
  showJourney();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Full", "QuotaExceededError");
  });
  storePrivacyConsent("denied");
  fireEvent.click(screen.getByRole("link", { name: /Starter Pro demo/ }));
  expect(browser.dataLayer).toBeUndefined();
  expect(localStorage.getItem(PRIVACY_CONSENT_KEY)).toBeNull();
});

it("ignores a read-only acceptance after withdrawal, even on a fresh page", async () => {
  storePrivacyConsent("accepted");
  showJourney();
  const blocked = () => {
    throw new DOMException("Read only", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(blocked);
  storePrivacyConsent("denied");
  const demo = screen.getByRole("link", { name: /Starter Pro demo/ });
  fireEvent.click(demo);
  expect(browser.dataLayer).toBeUndefined();
  vi.resetModules();
  const { hasAnalyticsConsent } = await import("@/lib/analytics");
  expect(hasAnalyticsConsent()).toBe(false);
  vi.restoreAllMocks();
  storePrivacyConsent("accepted");
  fireEvent.click(demo);
  expect(browser.dataLayer).toStrictEqual([
    { event: "python_engagement", status: "demo_requested" },
  ]);
});
