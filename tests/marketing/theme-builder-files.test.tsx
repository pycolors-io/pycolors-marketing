import * as React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { serializeTheme } from "@pycolors/color-engine";
import { ThemeBuilder } from "@/components/theme-builder/theme-builder";
import { ThemeOutput } from "@/components/theme-builder/theme-output";
import {
  createThemeBuilderState,
  updateThemeBuilderField,
} from "@/components/theme-builder/theme-builder-state";
import {
  createThemeConfigurationFile,
  MAX_THEME_CONFIGURATION_BYTES,
} from "@/components/theme-builder/theme-configuration";
import { DEFAULT_THEME_FONT } from "@/components/theme-builder/theme-typography";
import { downloadThemeFile } from "@/components/theme-builder/theme-file";
import { createThemeShareLink } from "@/components/theme-builder/theme-share-link";
import { createCopy } from "@/lib/i18n/copy-core";
import * as copyModule from "@/lib/i18n/use-copy";
import clientKeys from "@/messages/client-keys.json";
import fr from "@/messages/fr.json";

vi.mock("fumadocs-ui/provider/base", () => ({
  useTheme: () => ({ resolvedTheme: "dark" }),
}));
vi.mock("@/components/theme-builder/theme-file", () => ({
  downloadThemeFile: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(downloadThemeFile).mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
});
function mockClipboard() {
  const writeText = vi
    .fn<Clipboard["writeText"]>()
    .mockResolvedValue(undefined);
  vi.stubGlobal(
    "navigator",
    Object.create(window.navigator, { clipboard: { value: { writeText } } }),
  );
  return writeText;
}
function configuration() {
  return within(screen.getByRole("group", { name: "Theme configuration" }));
}
function chooseFormat(name: string) {
  fireEvent.mouseDown(screen.getByRole("tab", { name }), {
    button: 0,
    ctrlKey: false,
  });
}
function upload(content: string, read = vi.fn().mockResolvedValue(content)) {
  const file = new File([content], "saved.pycolors-theme.json", {
    type: "application/json",
  });
  Object.defineProperty(file, "text", { value: read });
  fireEvent.change(screen.getByLabelText("Open theme configuration file"), {
    target: { files: [file] },
  });
  return read;
}

describe("Theme Builder files", () => {
  it("opens and saves from the compact file menu and disables saving an invalid draft", async () => {
    render(<ThemeBuilder />);
    const fileButton = screen.getByRole("button", { name: "File" });
    const filePicker = vi.spyOn(
      screen.getByLabelText("Open theme configuration file"),
      "click",
    );
    const openMenu = () => fireEvent.keyDown(fileButton, { key: "ArrowDown" });
    openMenu();
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Save configuration" }),
    );
    expect(downloadThemeFile).toHaveBeenCalledWith(
      expect.objectContaining({ fileName: "monochrome.pycolors-theme.json" }),
    );
    await waitFor(() => expect(document.activeElement).toBe(fileButton));
    fireEvent.change(screen.getByRole("textbox", { name: /^Brand color/ }), {
      target: { value: "#12" },
    });
    openMenu();
    expect(
      await screen.findByRole("menuitem", { name: "Save configuration" }),
    ).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Open configuration" }),
    );
    expect(filePicker).toHaveBeenCalledOnce();
  });

  it("downloads each exact serializer artifact and a separate typography stylesheet", () => {
    render(<ThemeBuilder />);
    for (const [label, format, fileName, mediaType] of [
      ["CSS", "css", "monochrome.css", "text/css"],
      ["Tailwind v4", "tailwind-v4", "monochrome.tailwind.css", "text/css"],
      ["JSON", "json", "monochrome.tokens.json", "application/json"],
    ] as const) {
      chooseFormat(label);
      fireEvent.click(
        screen.getByRole("button", { name: `Download ${label}` }),
      );
      const serialized = serializeTheme(
        createThemeBuilderState().generatedTheme,
        format,
      );
      if (!serialized.ok) throw new Error("Expected export");
      expect(downloadThemeFile).toHaveBeenLastCalledWith({
        content: serialized.value.content,
        fileName,
        mediaType,
      });
    }
    fireEvent.keyDown(screen.getByRole("button", { name: /^Font family/ }), {
      key: "ArrowDown",
    });
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Geist Mono" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Download typography CSS" }),
    );
    expect(downloadThemeFile).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fileName: "monochrome.typography.css",
        mediaType: "text/css",
        content: expect.stringContaining('--font-sans: "Geist Mono"'),
      }),
    );
  });

  it("exports the last valid theme as a fixed-name Markdown guide without the theme name", () => {
    render(<ThemeBuilder />);
    chooseFormat("DESIGN.md");
    const download = () => {
      fireEvent.click(
        screen.getByRole("button", { name: "Download DESIGN.md" }),
      );
      return vi.mocked(downloadThemeFile).mock.lastCall?.[0];
    };
    const preset = download();
    expect(preset).toMatchObject({
      fileName: "DESIGN.md",
      mediaType: "text/markdown",
      content: expect.stringContaining("# DESIGN.md"),
    });
    const name = screen.getByRole("textbox", { name: "Theme name" });
    fireEvent.change(name, { target: { value: "Équipe privée - lancement" } });
    expect(download()).toEqual(preset);
    const brand = screen.getByRole("textbox", { name: /^Brand color/ });
    fireEvent.change(brand, { target: { value: "#0ea5e9" } });
    const custom = download();
    expect(custom?.content).not.toEqual(preset?.content);
    expect(custom?.content).not.toContain("Équipe privée");
    fireEvent.change(brand, { target: { value: "#0e" } });
    expect(download()).toEqual(custom);
    fireEvent.change(brand, { target: { value: "#0ea5e9" } });
    fireEvent.change(name, {
      target: { value: "Équipe privée | [Notes] <client>" },
    });
    expect(download()).toEqual(custom);
    fireEvent.click(
      screen.getByRole("button", { name: "View generated code" }),
    );
    expect(
      screen.getByRole("button", { name: "Copy DESIGN.md" }),
    ).toBeVisible();
    expect(
      screen.getByLabelText("DESIGN.md output. Selectable text.").textContent,
    ).toBe(custom?.content);
  });

  it("reaches Plotly inside Python by keyboard without changing the theme link", async () => {
    const writeText = mockClipboard();
    render(<ThemeBuilder />);
    const formats = within(
      screen.getByRole("tablist", { name: "Export format" }),
    );
    expect(formats.getAllByRole("tab")).toHaveLength(5);
    act(() => formats.getByRole("tab", { name: "CSS" }).focus());
    for (const name of ["Tailwind v4", "JSON", "DESIGN.md", "Python"]) {
      fireEvent.keyDown(formats.getByRole("tab", { selected: true }), {
        key: "ArrowRight",
      });
      await waitFor(() =>
        expect(
          formats.getByRole("tab", { name, selected: true }),
        ).toHaveFocus(),
      );
    }

    const files = within(screen.getByRole("tablist", { name: "Python file" }));
    const colors = files.getByRole("tab", {
      name: "Theme colors",
      selected: true,
    });
    act(() => colors.focus());
    fireEvent.keyDown(colors, { key: "ArrowRight" });
    await waitFor(() =>
      expect(
        files.getByRole("tab", { name: "Plotly example", selected: true }),
      ).toHaveFocus(),
    );
    expect(formats.getByRole("tab", { selected: true })).toHaveTextContent(
      "Python",
    );
    fireEvent.click(screen.getByRole("button", { name: /Copy theme link/ }));
    await screen.findByText("Theme link copied.");
    const config = createThemeConfigurationFile(
      createThemeBuilderState(),
      DEFAULT_THEME_FONT,
    );
    expect(writeText).toHaveBeenLastCalledWith(
      createThemeShareLink(location.href, config.content),
    );
  });

  it("keeps the Plotly script stable while downloading updated theme colors", async () => {
    const initial = createThemeBuilderState();
    const custom = updateThemeBuilderField(initial, "brandColor", "#0ea5e9");
    const { container, rerender } = render(
      <ThemeOutput theme={initial.generatedTheme} />,
    );
    chooseFormat("Python");
    chooseFormat("Plotly example");
    const instructions = screen.getByRole("region", {
      name: "Integration checklist",
    });
    expect(instructions).toHaveTextContent("python -m pip install plotly");
    for (const mode of ["light", "dark"]) {
      expect(instructions).toHaveTextContent(
        `python plotly_example.py --mode ${mode}`,
      );
      expect(instructions).toHaveTextContent(`report-${mode}.html`);
    }
    fireEvent.click(
      screen.getByRole("button", { name: "View generated code" }),
    );
    const preview = () =>
      screen.getByLabelText("plotly_example.py output. Selectable code.");
    const script = preview().textContent;
    expect(preview()).toBeVisible();
    expect(script).toContain("from theme import THEMES");
    expect(await axe(container)).toHaveNoViolations();

    for (const { generatedTheme } of [initial, custom]) {
      rerender(<ThemeOutput theme={generatedTheme} />);
      expect(preview().textContent).toBe(script);
      const colors = serializeTheme(generatedTheme, "python");
      if (!colors.ok) throw new Error("Expected Python export");
      fireEvent.click(
        screen.getByRole("button", { name: "Download theme.py" }),
      );
      expect(downloadThemeFile).toHaveBeenLastCalledWith({
        fileName: "theme.py",
        mediaType: "text/x-python",
        content: colors.value.content,
      });
      fireEvent.click(
        screen.getByRole("button", { name: "Download plotly_example.py" }),
      );
      expect(downloadThemeFile).toHaveBeenLastCalledWith({
        fileName: "plotly_example.py",
        mediaType: "text/x-python",
        content: script,
      });
    }

    const writeText = mockClipboard();
    fireEvent.click(
      screen.getByRole("button", { name: "Copy Plotly example" }),
    );
    expect(await screen.findByText("Copied to your clipboard.")).toHaveRole(
      "status",
    );
    expect(writeText).toHaveBeenLastCalledWith(script);
    preview().scrollTop = 500;
    chooseFormat("Theme colors");
    expect(screen.queryByText("Copied to your clipboard.")).toBeNull();
    expect(screen.queryByText("Download requested.")).toBeNull();
    const palette = screen.getByLabelText("Python output. Selectable code.");
    expect(palette.textContent).toContain("LIGHT_THEME = {");
    expect(palette.scrollTop).toBe(0);
  });

  it("announces failed Plotly transfers and successful retries in French", async () => {
    const messages: Record<string, string> = fr.site;
    const french = createCopy(
      "fr",
      Object.assign((key: string) => messages[key] ?? key, {
        has: (key: string) => clientKeys.includes(key),
      }),
    );
    const locale = vi.spyOn(copyModule, "useCopy").mockReturnValue(french);
    try {
      mockClipboard().mockRejectedValueOnce(new Error("Blocked"));
      vi.mocked(downloadThemeFile).mockImplementationOnce(() => {
        throw new Error("Unavailable");
      });
      render(<ThemeOutput theme={createThemeBuilderState().generatedTheme} />);
      chooseFormat("Python");
      chooseFormat("Exemple Plotly");
      const copy = screen.getByRole("button", {
        name: "Copier l’exemple Plotly",
      });
      const download = screen.getByRole("button", {
        name: "Télécharger plotly_example.py",
      });
      fireEvent.click(copy);
      expect(await screen.findByText(/La copie a été bloquée/)).toHaveRole(
        "status",
      );
      fireEvent.click(download);
      expect(
        screen.getByText(/Le téléchargement n'a pas pu démarrer/),
      ).toHaveRole("status");
      fireEvent.click(
        screen.getByRole("button", { name: "Afficher le code généré" }),
      );
      expect(
        screen.getByLabelText("Sortie plotly_example.py. Code sélectionnable."),
      ).toBeVisible();
      fireEvent.click(copy);
      expect(
        await screen.findByText("Copié dans le presse-papiers."),
      ).toHaveRole("status");
      fireEvent.click(download);
      expect(screen.getByText("Téléchargement demandé.")).toHaveRole("status");
      expect(screen.queryByText(/La copie a été bloquée/)).toBeNull();
      expect(
        screen.queryByText(/Le téléchargement n'a pas pu démarrer/),
      ).toBeNull();
      vi.mocked(downloadThemeFile).mockImplementationOnce(() => {
        throw new Error("Unavailable");
      });
      fireEvent.click(
        screen.getByRole("button", { name: "Télécharger theme.py" }),
      );
      expect(
        screen.getByText(
          /Pour copier theme.py, sélectionnez Couleurs du thème/,
        ),
      ).toHaveRole("status");
      chooseFormat("Couleurs du thème");
      expect(
        screen.getByRole("button", { name: "Copier Python" }),
      ).toBeVisible();
    } finally {
      locale.mockRestore();
    }
  });

  it("previews, copies and downloads the last valid Python module", async () => {
    const writeText = mockClipboard();
    render(<ThemeBuilder />);
    chooseFormat("Python");
    fireEvent.click(
      screen.getByRole("button", { name: "View generated code" }),
    );
    const preview = screen.getByLabelText("Python output. Selectable code.");
    const initial = createThemeBuilderState();
    const preset = serializeTheme(initial.generatedTheme, "python");
    if (!preset.ok) throw new Error("Expected preset Python export");
    expect(preview.textContent).toBe(preset.value.content);

    const brand = screen.getByRole("textbox", { name: /^Brand color/ });
    fireEvent.change(brand, { target: { value: "#0ea5e9" } });
    const custom = updateThemeBuilderField(initial, "brandColor", "#0ea5e9");
    const result = serializeTheme(custom.generatedTheme, "python");
    if (!result.ok) throw new Error("Expected custom Python export");
    const { content } = result.value;
    expect(preview.textContent).toBe(content);

    fireEvent.change(brand, { target: { value: "#0e" } });
    expect(preview.textContent).toBe(content);
    fireEvent.click(screen.getByRole("button", { name: "Copy Python" }));
    expect(await screen.findByText("Copied to your clipboard.")).toHaveRole(
      "status",
    );
    expect(writeText).toHaveBeenLastCalledWith(content);
    fireEvent.click(screen.getByRole("button", { name: "Download theme.py" }));
    expect(screen.getByText("Download requested.")).toHaveRole("status");
    expect(downloadThemeFile).toHaveBeenLastCalledWith({
      fileName: "theme.py",
      mediaType: "text/x-python",
      content,
    });
  });

  it("keeps other formats available when a Python color is malformed", () => {
    const { generatedTheme } = createThemeBuilderState();
    Object.assign(generatedTheme.modes.dark.semantic.primary, {
      srgbHex: "#GGGGGG",
    });
    render(<ThemeOutput theme={generatedTheme} />);
    chooseFormat("Python");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Check the theme colors and try exporting Python again.",
    );
    expect(
      screen.queryByRole("button", { name: "Download theme.py" }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Copy Python" })).toBeNull();
    chooseFormat("JSON");
    expect(screen.getByRole("button", { name: "Copy JSON" })).toBeVisible();
  });

  it("announces failed Python transfers and keeps the code available for manual selection", async () => {
    mockClipboard().mockRejectedValue(new Error("Blocked"));
    vi.mocked(downloadThemeFile).mockImplementationOnce(() => {
      throw new Error("Unavailable");
    });
    render(<ThemeBuilder />);
    chooseFormat("Python");
    fireEvent.click(screen.getByRole("button", { name: "Copy Python" }));
    expect(await screen.findByText(/Copying was blocked/)).toHaveRole("status");
    fireEvent.click(screen.getByRole("button", { name: "Download theme.py" }));
    expect(screen.getByText(/Download could not start/)).toHaveRole("status");
    fireEvent.click(
      screen.getByRole("button", { name: "View generated code" }),
    );
    expect(
      screen.getByLabelText("Python output. Selectable code."),
    ).toBeVisible();
  });

  it("saves and reopens a theme after a fresh editor mount", async () => {
    const first = render(<ThemeBuilder />);
    fireEvent.click(screen.getByRole("button", { name: "Indigo Ledger" }));
    fireEvent.keyDown(screen.getByRole("button", { name: /^Font family/ }), {
      key: "ArrowDown",
    });
    fireEvent.click(
      screen.getByRole("menuitemradio", { name: "Plus Jakarta Sans" }),
    );
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    const originalPreview = screen
      .getByRole("region", { name: "Dashboard" })
      .getAttribute("style");
    fireEvent.click(screen.getByRole("button", { name: "Save configuration" }));
    const saved = vi.mocked(downloadThemeFile).mock.calls[0]![0];
    expect(saved.fileName).toBe("indigo-ledger.pycolors-theme.json");
    first.unmount();
    render(<ThemeBuilder />);
    expect(screen.getByRole("textbox", { name: "Theme name" })).toHaveValue(
      "Monochrome",
    );
    upload(saved.content);
    await screen.findByText(
      "Configuration opened. Theme and appearance settings restored.",
    );
    expect(screen.getByRole("textbox", { name: "Theme name" })).toHaveValue(
      "Indigo Ledger",
    );
    expect(screen.getByRole("textbox", { name: /^Brand color/ })).toHaveValue(
      "#4f46e5",
    );
    expect(screen.getByRole("textbox", { name: "Neutral color" })).toHaveValue(
      "#64748b",
    );
    expect(
      screen.getByRole("button", { name: "Font family Plus Jakarta Sans" }),
    ).toBeVisible();
    expect(
      screen.getByRole("region", { name: "Dashboard" }).getAttribute("style"),
    ).toBe(originalPreview);
    fireEvent.click(screen.getByRole("button", { name: "Save configuration" }));
    expect(downloadThemeFile).toHaveBeenLastCalledWith(saved);
  });

  it("keeps last-valid downloads while preventing an incomplete configuration save", () => {
    render(<ThemeBuilder />);
    fireEvent.click(screen.getByRole("button", { name: "Download CSS" }));
    const valid = vi.mocked(downloadThemeFile).mock.calls[0]![0];
    fireEvent.change(screen.getByRole("textbox", { name: /^Brand color/ }), {
      target: { value: "#12" },
    });
    expect(
      screen.getByRole("button", { name: "Save configuration" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Download CSS" }));
    expect(downloadThemeFile).toHaveBeenLastCalledWith(valid);
  });

  it("rejects invalid and oversized files without changing the current theme", async () => {
    render(<ThemeBuilder />);
    fireEvent.click(screen.getByRole("button", { name: "Rose Atelier" }));
    const original = screen
      .getByRole("region", { name: "Dashboard" })
      .getAttribute("style");
    upload("{broken");
    await configuration().findByRole("alert");
    expect(
      screen.getByRole("region", { name: "Dashboard" }).getAttribute("style"),
    ).toBe(original);
    expect(screen.getByRole("textbox", { name: "Theme name" })).toHaveValue(
      "Rose Atelier",
    );
    const read = upload("x".repeat(MAX_THEME_CONFIGURATION_BYTES + 1));
    expect(read).not.toHaveBeenCalled();
    expect(configuration().getByRole("alert")).toHaveTextContent("16 KB");
    expect(screen.getByRole("textbox", { name: "Theme name" })).toHaveValue(
      "Rose Atelier",
    );
  });

  it("handles unreadable files and download failures without losing settings", async () => {
    render(<ThemeBuilder />);
    upload("{}", vi.fn().mockRejectedValue(new Error("Unreadable")));
    await screen.findByText(
      "This file could not be read. Your theme has not changed.",
    );
    vi.mocked(downloadThemeFile).mockImplementation(() => {
      throw new Error("Unavailable");
    });
    fireEvent.click(screen.getByRole("button", { name: "Download CSS" }));
    expect(
      screen.getByText(
        "Download could not start. Use Copy or select the code instead.",
      ),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Save configuration" }));
    expect(configuration().getByRole("alert")).toHaveTextContent(
      "configuration could not be downloaded",
    );
    expect(screen.getByRole("textbox", { name: "Theme name" })).toHaveValue(
      "Monochrome",
    );
  });

  it("does not overwrite edits made while a file is being read", async () => {
    render(<ThemeBuilder />);
    const state = updateThemeBuilderField(
      createThemeBuilderState(),
      "name",
      "Saved theme",
    );
    const saved = createThemeConfigurationFile(state, DEFAULT_THEME_FONT);
    let finish: (content: string) => void = () => {};
    upload(
      saved.content,
      vi.fn().mockImplementation(
        () =>
          new Promise<string>((resolve) => {
            finish = resolve;
          }),
      ),
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Theme name" }), {
      target: { value: "Newer edit" },
    });
    await act(async () => {
      finish(saved.content);
    });
    await waitFor(() =>
      expect(configuration().getByRole("alert")).toHaveTextContent(
        "settings changed",
      ),
    );
    expect(screen.getByRole("textbox", { name: "Theme name" })).toHaveValue(
      "Newer edit",
    );
  });
});

it("downloads product defaults with the current custom colors and geometry", () => {
  render(<ThemeBuilder />);
  fireEvent.change(screen.getByRole("textbox", { name: /^Brand color/ }), {
    target: { value: "#0ea5e9" },
  });
  fireEvent.click(screen.getByRole("button", { name: "XL" }));
  fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
  fireEvent.click(
    screen.getByRole("button", {
      name: "Download Starter Pro config",
    }),
  );
  const file = vi.mocked(downloadThemeFile).mock.calls.at(-1)![0];
  expect(file.fileName).toBe("appearance.ts");
  expect(file.content).toContain('"palette": "custom"');
  expect(file.content).toContain('"radius": "large"');
  expect(file.content).toContain('"mode": "dark"');
  expect(file.content).toContain('"light": {');
  expect(file.content).toContain('"dark": {');
});
