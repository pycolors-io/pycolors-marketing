// The document supplies the site colors. Resolve its light or dark mode before paint.
(() => {
  const root = globalThis.document.documentElement;
  let theme = "system";
  try {
    theme = globalThis.localStorage.getItem("theme") || "system";
  } catch {
    // Follow the system preference when storage is unavailable.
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
