// The document supplies the allowed styles and fallback before first paint.
(() => {
  const root = globalThis.document.documentElement;
  const settings = globalThis.document.currentScript?.dataset;
  let theme = "system";
  try {
    theme = globalThis.localStorage.getItem("theme") || "system";
    if (settings?.storageKey && settings.styles) {
      const style = globalThis.localStorage.getItem(settings.storageKey);
      if (settings.styles.split(" ").includes(style)) {
        root.dataset.siteStyle = style;
        root.dataset.marketingStyle = style;
      }
    }
  } catch {
    // Keep the server-rendered style and follow the system color mode.
  }
  if (
    root.dataset.siteStyle === "signature" &&
    !(
      settings?.standalonePreviewPath &&
      new RegExp(settings.standalonePreviewPath).test(
        globalThis.location.pathname,
      )
    )
  ) {
    theme = "light";
  }
  const resolved =
    theme === "light" || theme === "dark"
      ? theme
      : globalThis.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
})();
