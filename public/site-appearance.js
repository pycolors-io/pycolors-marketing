// Resolve the palette and its effective color mode before first paint.
(() => {
  const root = globalThis.document.documentElement;
  let theme = "system";
  let palette = "graphite";
  try {
    theme = globalThis.localStorage.getItem("theme") || "system";
    for (const key of [
      "pycolors:site-palette:v1",
      "pycolors:ui-pro-palette:v1",
    ]) {
      const value = globalThis.localStorage.getItem(key);
      if (
        value === "slate" ||
        value === "graphite" ||
        value === "pycolors" ||
        value === "monochrome"
      ) {
        palette = value === "slate" ? "graphite" : value;
        break;
      }
    }
  } catch {
    // Keep the default palette when storage is unavailable.
  }
  root.dataset.sitePalette = palette;
  const resolved =
    palette === "graphite"
      ? "dark"
      : theme === "light" || theme === "dark"
        ? theme
        : globalThis.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
})();
