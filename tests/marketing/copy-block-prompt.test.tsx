import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockNextStep } from "@/components/marketing/blocks/block-next-step";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { catalogEntries } from "@/lib/blocks/discovery";
import { createBlockIntegrationPrompt } from "@/lib/blocks/integration-prompt";
import { storePrivacyConsent } from "@/lib/privacy-consent";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

vi.unmock("next-intl");
vi.unmock("@/lib/i18n/use-copy");

const browser = window as Window & { dataLayer?: unknown[] };
const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
const blockId = "data/data-table";

function show(locale: "en" | "fr", inDocs: boolean) {
  return render(
    <NextIntlClientProvider
      locale={locale}
      timeZone="UTC"
      messages={locale === "fr" ? fr : en}
    >
      {!inDocs ? <CatalogMeasurement entries={catalogEntries} /> : null}
      <BlockNextStep blockId={blockId} inDocs={inDocs} />
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete browser.dataLayer;
  if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard);
  else Reflect.deleteProperty(navigator, "clipboard");
});

describe.each(["en", "fr"] as const)(
  "copying the Block prompt in %s",
  (locale) => {
    const name = locale === "fr" ? "Copier le prompt" : "Copy prompt";

    it.each([false, true])(
      "copies exactly one localized public prompt (Docs: %s)",
      async (inDocs) => {
        storePrivacyConsent("accepted");
        let finish!: () => void;
        const writeText = vi.fn(
          () =>
            new Promise<void>((resolve) => {
              finish = resolve;
            }),
        );
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: { writeText },
        });
        show(locale, inDocs);
        const button = screen.getByRole("button", { name });
        button.focus();
        fireEvent.click(button);
        fireEvent.click(button);
        expect(button).toHaveAttribute("aria-busy", "true");
        expect(writeText).toHaveBeenCalledExactlyOnceWith(
          createBlockIntegrationPrompt(blockId, locale),
        );
        await act(async () => finish());
        expect(screen.getByRole("status")).toHaveTextContent(
          locale === "fr" ? "Prompt copié." : "Prompt copied.",
        );
        expect(button).toHaveFocus();
        expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
        expect(browser.dataLayer).toBeUndefined();
      },
    );

    it.each(["denied", "unavailable"])(
      "offers selectable text when clipboard is %s",
      async (failure) => {
        const writeText = vi
          .fn()
          .mockRejectedValue(new Error("Clipboard blocked"));
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: failure === "denied" ? { writeText } : undefined,
        });
        show(locale, true);
        const button = screen.getByRole("button", { name });
        button.focus();
        fireEvent.click(button);
        await waitFor(() =>
          expect(screen.getByRole("status")).toHaveTextContent(
            locale === "fr"
              ? "Presse-papiers indisponible"
              : "Clipboard unavailable",
          ),
        );
        expect(button).toHaveFocus();
        const fallback = screen.getByRole<HTMLTextAreaElement>("textbox", {
          name: locale === "fr" ? "Prompt d’intégration" : "Integration prompt",
        });
        expect(fallback).toHaveAttribute("readonly");
        expect(fallback).toHaveValue(
          createBlockIntegrationPrompt(blockId, locale),
        );
        fallback.focus();
        expect(fallback.selectionStart).toBe(0);
        expect(fallback.selectionEnd).toBe(fallback.value.length);
        expect(browser.dataLayer).toBeUndefined();
      },
    );
  },
);
